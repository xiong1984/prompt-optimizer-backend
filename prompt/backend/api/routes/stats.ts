import { Router } from 'express';
import { supabase } from '../../lib/supabase.js';
import {
  formatSuccessResponse,
  formatErrorResponse,
  generateId
} from '../../lib/utils.js';
import { validateStatsResponse } from '../../lib/schemas.js';
import { logger } from '../../lib/logger.js';

const router = Router();

// GET /api/stats - Get overall statistics
router.get('/', async (req: express.Request, res: express.Response) => {
  const requestId = generateId();

  try {
    logger.info('Fetching statistics', { requestId });

    // Get total optimizations count
    const { count: totalOptimizations, error: countError } = await supabase
      .from('optimization_requests')
      .select('*', { count: 'exact', head: true });

    if (countError) {
      throw new Error(`Failed to fetch total count: ${countError.message}`);
    }

    // Get average improvement score for completed requests
    const { data: improvementData, error: improvementError } = await supabase
      .from('optimization_requests')
      .select('improvement_score')
      .eq('status', 'completed')
      .not('improvement_score', 'is', null);

    if (improvementError) {
      throw new Error(`Failed to fetch improvement data: ${improvementError.message}`);
    }

    const averageImprovement = improvementData && improvementData.length > 0
      ? improvementData.reduce((sum, record) => sum + (record.improvement_score || 0), 0) / improvementData.length
      : 0;

    // Get domain distribution
    const { data: domainData, error: domainError } = await supabase
      .from('optimization_requests')
      .select('domain')
      .eq('status', 'completed');

    if (domainError) {
      throw new Error(`Failed to fetch domain data: ${domainError.message}`);
    }

    const domainDistribution = domainData?.reduce((acc, record) => {
      acc[record.domain] = (acc[record.domain] || 0) + 1;
      return acc;
    }, {} as Record<string, number>) || {};

    // Get optimization level distribution
    const { data: levelData, error: levelError } = await supabase
      .from('optimization_requests')
      .select('optimization_level')
      .eq('status', 'completed');

    if (levelError) {
      throw new Error(`Failed to fetch level data: ${levelError.message}`);
    }

    const levelDistribution = levelData?.reduce((acc, record) => {
      acc[record.optimization_level] = (acc[record.optimization_level] || 0) + 1;
      return acc;
    }, {} as Record<string, number>) || {};

    // Get recent optimizations (last 10)
    const { data: recentData, error: recentError } = await supabase
      .from('optimization_requests')
      .select(`
        id,
        domain,
        optimization_level,
        status,
        processing_time_ms,
        improvement_score,
        created_at
      `)
      .eq('status', 'completed')
      .order('created_at', { ascending: false })
      .limit(10);

    if (recentError) {
      throw new Error(`Failed to fetch recent data: ${recentError.message}`);
    }

    const statsData = {
      totalOptimizations: totalOptimizations || 0,
      averageImprovement: Number(averageImprovement.toFixed(3)),
      domainDistribution,
      levelDistribution,
      recentOptimizations: recentData || []
    };

    // Validate response
    const validation = validateStatsResponse({
      success: true,
      data: statsData,
      timestamp: new Date().toISOString()
    });

    if (!validation.success) {
      logger.error('Stats response validation failed', {
        requestId,
        errors: validation.errors
      });
      throw new Error('Internal error: Invalid response format');
    }

    logger.info('Statistics retrieved successfully', {
      requestId,
      totalOptimizations,
      averageImprovement
    });

    res.json(formatSuccessResponse(statsData, requestId));

  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';

    logger.error('Failed to fetch statistics', {
      requestId,
      error: errorMessage
    });

    res.status(500).json(formatErrorResponse(
      'STATS_FETCH_FAILED',
      errorMessage,
      requestId
    ));
  }
});

// GET /api/stats/domains - Get detailed domain statistics
router.get('/domains', async (req: express.Request, res: express.Response) => {
  const requestId = generateId();

  try {
    const { data, error } = await supabase
      .from('optimization_requests')
      .select(`
        domain,
        optimization_level,
        status,
        processing_time_ms,
        improvement_score,
        created_at
      `)
      .eq('status', 'completed')
      .order('created_at', { ascending: false });

    if (error) {
      throw new Error(`Failed to fetch domain stats: ${error.message}`);
    }

    // Calculate detailed statistics for each domain
    const domainStats = (data || []).reduce((acc, record) => {
      const domain = record.domain;

      if (!acc[domain]) {
        acc[domain] = {
          domain,
          totalOptimizations: 0,
          averageImprovement: 0,
          averageProcessingTime: 0,
          optimizationLevels: {},
          recentOptimizations: []
        };
      }

      const stats = acc[domain];
      stats.totalOptimizations++;

      if (record.improvement_score) {
        stats.averageImprovement = (stats.averageImprovement * (stats.totalOptimizations - 1) + record.improvement_score) / stats.totalOptimizations;
      }

      if (record.processing_time_ms) {
        stats.averageProcessingTime = (stats.averageProcessingTime * (stats.totalOptimizations - 1) + record.processing_time_ms) / stats.totalOptimizations;
      }

      // Track optimization levels
      stats.optimizationLevels[record.optimization_level] = (stats.optimizationLevels[record.optimization_level] || 0) + 1;

      return acc;
    }, {} as Record<string, any>);

    logger.info('Domain statistics retrieved', {
      requestId,
      domainCount: Object.keys(domainStats).length
    });

    res.json(formatSuccessResponse(Object.values(domainStats), requestId));

  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';

    logger.error('Failed to fetch domain statistics', {
      requestId,
      error: errorMessage
    });

    res.status(500).json(formatErrorResponse(
      'DOMAIN_STATS_FAILED',
      errorMessage,
      requestId
    ));
  }
});

// GET /api/stats/performance - Get performance metrics
router.get('/performance', async (req: express.Request, res: express.Response) => {
  const requestId = generateId();

  try {
    const days = parseInt(req.query.days as string) || 7; // Default to 7 days
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const { data, error } = await supabase
      .from('optimization_requests')
      .select(`
        created_at,
        status,
        processing_time_ms,
        improvement_score,
        domain,
        optimization_level
      `)
      .gte('created_at', startDate.toISOString())
      .order('created_at', { ascending: true });

    if (error) {
      throw new Error(`Failed to fetch performance data: ${error.message}`);
    }

    // Calculate performance metrics
    const performanceData = {
      timeRange: {
        days,
        startDate: startDate.toISOString(),
        endDate: new Date().toISOString()
      },
      totalRequests: data?.length || 0,
      completedRequests: data?.filter(r => r.status === 'completed').length || 0,
      failedRequests: data?.filter(r => r.status === 'failed').length || 0,
      successRate: 0,
      averageProcessingTime: 0,
      averageImprovement: 0,
      dailyStats: {} as Record<string, any>
    };

    if (data && data.length > 0) {
      const completed = data.filter(r => r.status === 'completed');

      performanceData.successRate = (completed.length / data.length) * 100;

      if (completed.length > 0) {
        performanceData.averageProcessingTime = completed.reduce((sum, r) => sum + (r.processing_time_ms || 0), 0) / completed.length;
        performanceData.averageImprovement = completed.reduce((sum, r) => sum + (r.improvement_score || 0), 0) / completed.length;
      }

      // Group by day
      data.forEach(record => {
        const day = record.created_at.split('T')[0];
        if (!performanceData.dailyStats[day]) {
          performanceData.dailyStats[day] = {
            total: 0,
            completed: 0,
            failed: 0,
            averageProcessingTime: 0,
            averageImprovement: 0
          };
        }

        const dayStats = performanceData.dailyStats[day];
        dayStats.total++;

        if (record.status === 'completed') {
          dayStats.completed++;
          dayStats.averageProcessingTime = (dayStats.averageProcessingTime * (dayStats.completed - 1) + (record.processing_time_ms || 0)) / dayStats.completed;
          dayStats.averageImprovement = (dayStats.averageImprovement * (dayStats.completed - 1) + (record.improvement_score || 0)) / dayStats.completed;
        } else if (record.status === 'failed') {
          dayStats.failed++;
        }
      });
    }

    logger.info('Performance metrics retrieved', {
      requestId,
      timeRangeDays: days,
      totalRequests: performanceData.totalRequests,
      successRate: performanceData.successRate
    });

    res.json(formatSuccessResponse(performanceData, requestId));

  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';

    logger.error('Failed to fetch performance metrics', {
      requestId,
      error: errorMessage
    });

    res.status(500).json(formatErrorResponse(
      'PERFORMANCE_STATS_FAILED',
      errorMessage,
      requestId
    ));
  }
});

export { router as statsRouter };