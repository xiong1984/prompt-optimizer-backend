import { Router } from 'express';
import { z } from 'zod';
import { optimizePrompt } from '../../lib/deepseek.js';
import { supabase, OptimizationRequest, OptimizationAnalysis, OptimizationVariation } from '../../lib/supabase.js';
import {
  validateOptimizeRequest,
  validateOptimizeResponse,
  type OptimizeRequest,
  type OptimizationResult
} from '../../lib/schemas.js';
import {
  formatErrorResponse,
  formatSuccessResponse,
  generateId,
  calculateProcessingTime,
  createLogContext,
  sanitizeInput,
  parseDomain,
  parseOptimizationLevel,
  getImprovementFactor
} from '../../lib/utils.js';
import { optimizeRateLimit } from '../middleware/security.js';
import { logger } from '../../lib/logger.js';

const router = Router();

// Apply specific rate limiting for optimization endpoint
router.use(optimizeRateLimit);

// POST /api/optimize - Main optimization endpoint
router.post('/', async (req: express.Request, res: express.Response) => {
  const requestId = generateId();
  const startTime = Date.now();

  try {
    // Validate request body
    const validation = validateOptimizeRequest(req.body);
    if (!validation.success) {
      logger.warn('Invalid optimization request', {
        requestId,
        errors: validation.errors,
        body: req.body
      });

      return res.status(400).json(formatErrorResponse(
        'VALIDATION_ERROR',
        validation.errors!.join(', '),
        requestId
      ));
    }

    const optimizeRequest: OptimizeRequest = validation.data;

    // Sanitize and validate inputs
    const sanitizedPrompt = sanitizeInput(optimizeRequest.prompt);
    const domain = parseDomain(optimizeRequest.domain);
    const level = parseOptimizationLevel(optimizeRequest.optimizationLevel);

    logger.info('Processing optimization request', {
      requestId,
      domain,
      level,
      promptLength: sanitizedPrompt.length
    });

    // Insert initial request record
    const { data: requestData, error: requestError } = await supabase
      .from('optimization_requests')
      .insert({
        id: requestId,
        original_prompt: sanitizedPrompt,
        domain,
        optimization_level: level,
        status: 'processing'
      })
      .select()
      .single();

    if (requestError) {
      logger.error('Failed to create optimization request', {
        requestId,
        error: requestError.message
      });

      throw new Error('Database error while creating request');
    }

    // Call DeepSeek API for optimization
    const aiResult: OptimizationResult = await optimizePrompt({
      prompt: sanitizedPrompt,
      domain,
      optimizationLevel: level as any,
      targetImprovement: getImprovementFactor(level)
    });

    // Store optimization analysis
    const analysisId = generateId();
    const { error: analysisError } = await supabase
      .from('optimization_analyses')
      .insert({
        id: analysisId,
        request_id: requestId,
        overall_score: aiResult.analysis.overallScore,
        clarity_score: aiResult.analysis.clarityScore,
        specificity_score: aiResult.analysis.specificityScore,
        context_score: aiResult.analysis.contextScore,
        actionability_score: aiResult.analysis.actionabilityScore,
        format_score: aiResult.analysis.formatScore,
        strengths: aiResult.analysis.strengths,
        weaknesses: aiResult.analysis.weaknesses,
        suggestions: aiResult.analysis.suggestions
      });

    if (analysisError) {
      logger.error('Failed to save analysis', {
        requestId,
        error: analysisError.message
      });
      // Continue despite analysis save failure
    }

    // Store variations
    if (aiResult.variations && aiResult.variations.length > 0) {
      const variationsToInsert = aiResult.variations.map(variation => ({
        id: generateId(),
        request_id: requestId,
        variation_type: variation.type,
        variation_text: variation.text,
        pattern_used: variation.pattern
      }));

      const { error: variationsError } = await supabase
        .from('optimization_variations')
        .insert(variationsToInsert);

      if (variationsError) {
        logger.error('Failed to save variations', {
          requestId,
          error: variationsError.message
        });
        // Continue despite variations save failure
      }
    }

    // Update request with completed status
    const processingTime = calculateProcessingTime(startTime);
    const { error: updateError } = await supabase
      .from('optimization_requests')
      .update({
        optimized_prompt: aiResult.optimizedPrompt,
        status: 'completed',
        processing_time_ms: processingTime,
        improvement_score: aiResult.improvementScore,
        techniques_used: aiResult.techniquesUsed,
        updated_at: new Date().toISOString()
      })
      .eq('id', requestId);

    if (updateError) {
      logger.error('Failed to update request status', {
        requestId,
        error: updateError.message
      });
      // Continue despite update failure
    }

    // Prepare response data
    const responseData = {
      requestId,
      optimizedPrompt: aiResult.optimizedPrompt,
      analysis: aiResult.analysis,
      variations: aiResult.variations,
      techniquesUsed: aiResult.techniquesUsed,
      improvementScore: aiResult.improvementScore,
      processingTimeMs: processingTime
    };

    // Validate response
    const responseValidation = validateOptimizeResponse({
      success: true,
      data: responseData,
      timestamp: new Date().toISOString(),
      requestId
    });

    if (!responseValidation.success) {
      logger.error('Response validation failed', {
        requestId,
        errors: responseValidation.errors
      });
      throw new Error('Internal error: Invalid response format');
    }

    logger.info('Optimization completed successfully', {
      requestId,
      processingTime,
      improvementScore: aiResult.improvementScore,
      domain,
      level
    });

    res.json(formatSuccessResponse(responseData, requestId));

  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';

    logger.error('Optimization failed', {
      requestId,
      error: errorMessage,
      processingTime: calculateProcessingTime(startTime)
    });

    // Update request with failed status
    try {
      await supabase
        .from('optimization_requests')
        .update({
          status: 'failed',
          error_message: errorMessage,
          updated_at: new Date().toISOString()
        })
        .eq('id', requestId);
    } catch (dbError) {
      logger.error('Failed to update request failure status', {
        requestId,
        error: dbError instanceof Error ? dbError.message : 'Database error'
      });
    }

    // Determine appropriate status code
    let statusCode = 500;
    let errorCode = 'OPTIMIZATION_FAILED';

    if (errorMessage.includes('rate limit')) {
      statusCode = 429;
      errorCode = 'RATE_LIMIT_EXCEEDED';
    } else if (errorMessage.includes('timeout')) {
      statusCode = 408;
      errorCode = 'REQUEST_TIMEOUT';
    } else if (errorMessage.includes('validation')) {
      statusCode = 400;
      errorCode = 'VALIDATION_ERROR';
    } else if (errorMessage.includes('DeepSeek')) {
      statusCode = 502;
      errorCode = 'AI_SERVICE_ERROR';
    }

    res.status(statusCode).json(formatErrorResponse(errorCode, errorMessage, requestId));
  }
});

// GET /api/optimize/:id - Get optimization request by ID
router.get('/:id', async (req: express.Request, res: express.Response) => {
  const requestId = req.params.id;
  const { generateRequestId } = require('../../lib/utils');
  const requestTrackerId = generateRequestId();

  try {
    // Validate UUID format
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
    if (!uuidRegex.test(requestId)) {
      return res.status(400).json(formatErrorResponse(
        'INVALID_REQUEST_ID',
        'Invalid request ID format',
        requestTrackerId
      ));
    }

    // Fetch request with related data
    const { data: request, error } = await supabase
      .from('optimization_requests')
      .select(`
        *,
        optimization_analyses (
          overall_score,
          clarity_score,
          specificity_score,
          context_score,
          actionability_score,
          format_score,
          strengths,
          weaknesses,
          suggestions
        ),
        optimization_variations (
          variation_type,
          variation_text,
          pattern_used
        )
      `)
      .eq('id', requestId)
      .single();

    if (error || !request) {
      return res.status(404).json(formatErrorResponse(
        'REQUEST_NOT_FOUND',
        'Optimization request not found',
        requestTrackerId
      ));
    }

    logger.info('Retrieved optimization request', {
      requestId: requestTrackerId,
      targetRequestId: requestId,
      status: request.status
    });

    res.json(formatSuccessResponse(request, requestTrackerId));

  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';

    logger.error('Failed to retrieve optimization request', {
      requestId: requestTrackerId,
      targetRequestId: requestId,
      error: errorMessage
    });

    res.status(500).json(formatErrorResponse(
      'RETRIEVAL_FAILED',
      errorMessage,
      requestTrackerId
    ));
  }
});

// DELETE /api/optimize/:id - Delete optimization request (admin functionality)
router.delete('/:id', async (req: express.Request, res: express.Response) => {
  const requestId = req.params.id;
  const { generateRequestId } = require('../../lib/utils');
  const requestTrackerId = generateRequestId();

  try {
    // Validate UUID format
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
    if (!uuidRegex.test(requestId)) {
      return res.status(400).json(formatErrorResponse(
        'INVALID_REQUEST_ID',
        'Invalid request ID format',
        requestTrackerId
      ));
    }

    // Delete related records first (variations and analyses)
    await supabase
      .from('optimization_variations')
      .delete()
      .eq('request_id', requestId);

    await supabase
      .from('optimization_analyses')
      .delete()
      .eq('request_id', requestId);

    // Delete the main request
    const { error } = await supabase
      .from('optimization_requests')
      .delete()
      .eq('id', requestId);

    if (error) {
      throw new Error(`Failed to delete request: ${error.message}`);
    }

    logger.info('Deleted optimization request', {
      requestId: requestTrackerId,
      targetRequestId: requestId
    });

    res.json(formatSuccessResponse(
      { deleted: true, requestId },
      requestTrackerId
    ));

  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';

    logger.error('Failed to delete optimization request', {
      requestId: requestTrackerId,
      targetRequestId: requestId,
      error: errorMessage
    });

    res.status(500).json(formatErrorResponse(
      'DELETION_FAILED',
      errorMessage,
      requestTrackerId
    ));
  }
});

export default router;