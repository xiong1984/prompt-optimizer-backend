import OpenAI from 'openai';
import { config } from './config.js';
import { logger } from './logger.js';

// DeepSeek API configuration
const deepseekClient = new OpenAI({
  apiKey: config.DEEPSEEK_API_KEY,
  baseURL: 'https://api.deepseek.com/v1',
  maxRetries: 3,
  timeout: 30000 // 30 seconds
});

// Retry configuration
const RETRY_DELAYS = [1000, 2000, 4000]; // Exponential backoff in ms
const MAX_RETRIES = 3;

export interface DeepSeekResponse {
  choices: Array<{
    message: {
      content: string;
    };
  }>;
  usage?: {
    prompt_tokens: number;
    completion_tokens: number;
    total_tokens: number;
  };
}

export interface OptimizationRequest {
  prompt: string;
  domain: string;
  optimizationLevel: 'basic' | 'standard' | 'advanced' | 'expert';
  targetImprovement: number; // 1.2, 1.5, 2.0, 2.5
}

export interface OptimizationResult {
  optimizedPrompt: string;
  analysis: {
    overallScore: number;
    clarityScore: number;
    specificityScore: number;
    contextScore: number;
    actionabilityScore: number;
    formatScore: number;
    strengths: string[];
    weaknesses: string[];
    suggestions: string[];
  };
  variations: Array<{
    type: string;
    text: string;
    pattern?: string;
  }>;
  techniquesUsed: string[];
  improvementScore: number;
}

// Sleep helper for retry delays
const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

// Create optimization prompt based on domain and level
function createOptimizationPrompt(request: OptimizationRequest): string {
  const { prompt, domain, optimizationLevel, targetImprovement } = request;

  const domainPrompts = {
    technology: 'Focus on technical accuracy, implementation details, and practical coding examples.',
    business: 'Focus on ROI, stakeholder alignment, business metrics, and actionable outcomes.',
    education: 'Focus on learning objectives, clarity of concepts, and pedagogical effectiveness.',
    creative: 'Focus on originality, engagement, artistic expression, and emotional impact.',
    research: 'Focus on methodological rigor, data analysis, academic standards, and reproducibility.',
    general: 'Focus on general clarity, structure, and effectiveness across any domain.'
  };

  const levelPrompts = {
    basic: 'Improve the prompt with basic enhancements for clarity and structure.',
    standard: 'Enhance the prompt with specific details, better context, and actionable elements.',
    advanced: 'Completely transform the prompt with expert-level specificity, constraints, and optimization.',
    expert: 'Create a world-class prompt with advanced techniques, multi-dimensional optimization, and exceptional results.'
  };

  return `You are an expert prompt optimizer specializing in ${domain} applications.

${domainPrompts[domain as keyof typeof domainPrompts]}

${levelPrompts[optimizationLevel]}

TASK: Optimize the following user prompt to achieve a ${targetImprovement}x improvement in quality and effectiveness.

ORIGINAL PROMPT:
"""
${prompt}
"""

Analyze the original prompt and provide:

1. OPTIMIZED PROMPT: A dramatically improved version that incorporates:
   - Enhanced clarity and specificity
   - Better context and constraints
   - Action-oriented instructions
   - Improved structure and formatting
   - Domain-specific optimizations

2. QUALITY ANALYSIS (scores 0-1):
   - Overall Score: Combined effectiveness rating
   - Clarity Score: How clear and understandable
   - Specificity Score: Detailed and concrete elements
   - Context Score: Background information and constraints
   - Actionability Score: Ability to take specific actions
   - Format Score: Structure and organization

3. IMPROVEMENT ANALYSIS:
   - Strengths: What works well in the optimized version
   - Weaknesses: Areas that could be further improved
   - Suggestions: Additional optimization recommendations

4. ALTERNATIVE VARIATIONS (3 variations):
   - Role-based variation: Frame from a specific professional perspective
   - Objective-focused variation: Emphasize different goals or outcomes
   - Constraint-aware variation: Adjust for specific limitations or requirements

5. TECHNIQUES USED: List the optimization techniques applied

Provide your response in this JSON format:
{
  "optimizedPrompt": "...",
  "analysis": {
    "overallScore": 0.85,
    "clarityScore": 0.9,
    "specificityScore": 0.8,
    "contextScore": 0.85,
    "actionabilityScore": 0.9,
    "formatScore": 0.8,
    "strengths": ["...", "..."],
    "weaknesses": ["...", "..."],
    "suggestions": ["...", "..."]
  },
  "variations": [
    {"type": "role_based", "text": "...", "pattern": "..."},
    {"type": "objective_focused", "text": "...", "pattern": "..."},
    {"type": "constraint_aware", "text": "...", "pattern": "..."}
  ],
  "techniquesUsed": ["...", "...", "..."]
}`;
}

// Call DeepSeek API with retry logic
export async function optimizePrompt(request: OptimizationRequest): Promise<OptimizationResult> {
  const startTime = Date.now();
  let lastError: Error | null = null;

  for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
    try {
      logger.info('Calling DeepSeek API', {
        attempt: attempt + 1,
        domain: request.domain,
        level: request.optimizationLevel
      });

      const completion = await deepseekClient.chat.completions.create({
        model: 'deepseek-chat',
        messages: [
          {
            role: 'system',
            content: 'You are an expert prompt optimizer. Always respond with valid JSON only.'
          },
          {
            role: 'user',
            content: createOptimizationPrompt(request)
          }
        ],
        max_tokens: config.DEEPSEEK_MAX_TOKENS,
        temperature: config.DEEPSEEK_TEMPERATURE,
        response_format: { type: 'json_object' }
      });

      const response = completion as DeepSeekResponse;

      if (!response.choices || response.choices.length === 0 || !response.choices[0].message.content) {
        throw new Error('Invalid response from DeepSeek API: No content received');
      }

      let result: OptimizationResult;
      try {
        result = JSON.parse(response.choices[0].message.content);
      } catch (parseError) {
        logger.error('Failed to parse DeepSeek response', {
          content: response.choices[0].message.content,
          error: parseError instanceof Error ? parseError.message : 'Unknown parsing error'
        });
        throw new Error('Invalid JSON response from DeepSeek API');
      }

      // Validate result structure
      if (!result.optimizedPrompt || !result.analysis || !result.variations) {
        throw new Error('Invalid response structure from DeepSeek API');
      }

      // Calculate improvement score based on level
      const improvementScores = {
        basic: 0.2,    // 1.2x improvement
        standard: 0.5, // 1.5x improvement
        advanced: 1.0, // 2.0x improvement
        expert: 1.5    // 2.5x improvement
      };

      result.improvementScore = improvementScores[request.optimizationLevel];

      const processingTime = Date.now() - startTime;
      logger.info('DeepSeek optimization completed', {
        processingTimeMs: processingTime,
        tokensUsed: response.usage?.total_tokens || 0,
        improvementScore: result.improvementScore
      });

      return result;

    } catch (error) {
      lastError = error instanceof Error ? error : new Error('Unknown error');
      logger.error('DeepSeek API call failed', {
        attempt: attempt + 1,
        error: lastError.message,
        willRetry: attempt < MAX_RETRIES
      });

      if (attempt < MAX_RETRIES) {
        const delay = RETRY_DELAYS[attempt] || RETRY_DELAYS[RETRY_DELAYS.length - 1];
        logger.info(`Retrying DeepSeek API call in ${delay}ms`);
        await sleep(delay);
      }
    }
  }

  // All retries failed
  throw new Error(`DeepSeek API failed after ${MAX_RETRIES + 1} attempts. Last error: ${lastError?.message}`);
}

// Health check for DeepSeek API
export async function checkDeepSeekHealth(): Promise<{ connected: boolean; error: string | null }> {
  try {
    const response = await deepseekClient.chat.completions.create({
      model: 'deepseek-chat',
      messages: [{ role: 'user', content: 'Hello' }],
      max_tokens: 10,
      temperature: 0.1
    });

    return {
      connected: true,
      error: null
    };
  } catch (error) {
    return {
      connected: false,
      error: error instanceof Error ? error.message : 'Unknown DeepSeek API error'
    };
  }
}