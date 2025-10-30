import { z } from 'zod';

// Domain enumeration
export const DomainSchema = z.enum(['technology', 'business', 'education', 'creative', 'research', 'general']);

// Optimization level enumeration
export const OptimizationLevelSchema = z.enum(['basic', 'standard', 'advanced', 'expert']);

// Request status enumeration
export const RequestStatusSchema = z.enum(['processing', 'completed', 'failed']);

// Score range schema (0-1)
export const ScoreSchema = z.number().min(0).max(1);

// Optimization request schema
export const OptimizationRequestSchema = z.object({
  prompt: z.string().min(1, 'Prompt cannot be empty').max(10000, 'Prompt too long'),
  domain: DomainSchema.default('general'),
  optimizationLevel: OptimizationLevelSchema.default('standard')
});

// Quality analysis schema
export const QualityAnalysisSchema = z.object({
  overallScore: ScoreSchema,
  clarityScore: ScoreSchema,
  specificityScore: ScoreSchema,
  contextScore: ScoreSchema,
  actionabilityScore: ScoreSchema,
  formatScore: ScoreSchema,
  strengths: z.array(z.string()),
  weaknesses: z.array(z.string()),
  suggestions: z.array(z.string())
});

// Optimization variation schema
export const OptimizationVariationSchema = z.object({
  type: z.enum(['role_based', 'objective_focused', 'constraint_aware', 'context_enriched', 'alternative']),
  text: z.string().min(1),
  pattern: z.string().optional()
});

// DeepSeek response schema
export const DeepSeekResponseSchema = z.object({
  optimizedPrompt: z.string().min(1),
  analysis: QualityAnalysisSchema,
  variations: z.array(OptimizationVariationSchema),
  techniquesUsed: z.array(z.string())
});

// Database record schemas
export const OptimizationRequestRecordSchema = z.object({
  id: z.string().uuid(),
  original_prompt: z.string(),
  optimized_prompt: z.string(),
  domain: DomainSchema,
  optimization_level: OptimizationLevelSchema,
  status: RequestStatusSchema,
  error_message: z.string().nullable().optional(),
  processing_time_ms: z.number().int().positive().optional(),
  improvement_score: ScoreSchema.optional(),
  techniques_used: z.any().optional(), // JSONB
  created_at: z.string().datetime(),
  updated_at: z.string().datetime()
});

export const OptimizationAnalysisRecordSchema = z.object({
  id: z.string().uuid(),
  request_id: z.string().uuid(),
  overall_score: ScoreSchema,
  clarity_score: ScoreSchema,
  specificity_score: ScoreSchema,
  context_score: ScoreSchema,
  actionability_score: ScoreSchema,
  format_score: ScoreSchema,
  strengths: z.any(), // JSONB
  weaknesses: z.any(), // JSONB
  suggestions: z.any(), // JSONB
  created_at: z.string().datetime()
});

export const OptimizationVariationRecordSchema = z.object({
  id: z.string().uuid(),
  request_id: z.string().uuid(),
  variation_type: OptimizationVariationSchema.shape.type,
  variation_text: z.string(),
  pattern_used: z.string().nullable().optional(),
  created_at: z.string().datetime()
});

export const ApiLogRecordSchema = z.object({
  id: z.string().uuid(),
  endpoint: z.string(),
  method: z.enum(['GET', 'POST', 'PUT', 'DELETE', 'PATCH']),
  status_code: z.number().int().min(100).max(599),
  response_time_ms: z.number().int().positive(),
  request_size_bytes: z.number().int().positive().optional(),
  response_size_bytes: z.number().int().positive().optional(),
  user_agent: z.string().nullable().optional(),
  ip_address: z.string().nullable().optional(),
  error_message: z.string().nullable().optional(),
  created_at: z.string().datetime()
});

// DeepSeek response schema
export const DeepSeekResponseSchema = z.object({
  optimizedPrompt: z.string().min(1),
  analysis: QualityAnalysisSchema,
  variations: z.array(OptimizationVariationSchema),
  techniquesUsed: z.array(z.string())
});

// API request/response schemas
export const OptimizeRequestSchema = z.object({
  prompt: z.string().min(1, 'Prompt cannot be empty').max(10000, 'Prompt too long'),
  domain: DomainSchema.default('general'),
  optimizationLevel: OptimizationLevelSchema.default('standard')
});

export const OptimizeResponseSchema = z.object({
  success: z.boolean(),
  data: z.object({
    requestId: z.string().uuid(),
    optimizedPrompt: z.string(),
    analysis: QualityAnalysisSchema,
    variations: z.array(OptimizationVariationSchema),
    techniquesUsed: z.array(z.string()),
    improvementScore: ScoreSchema,
    processingTimeMs: z.number().int().positive()
  }).optional(),
  error: z.object({
    code: z.string(),
    message: z.string()
  }).optional(),
  timestamp: z.string().datetime(),
  requestId: z.string().uuid()
});

export const StatsResponseSchema = z.object({
  success: z.boolean(),
  data: z.object({
    totalOptimizations: z.number().int(),
    averageImprovement: z.number(),
    domainDistribution: z.record(z.number()),
    levelDistribution: z.record(z.number()),
    recentOptimizations: z.array(OptimizationRequestRecordSchema.pick({
      id: true,
      domain: true,
      optimization_level: true,
      status: true,
      processing_time_ms: true,
      improvement_score: true,
      created_at: true
    }))
  }),
  timestamp: z.string().datetime()
});

export const FeaturesResponseSchema = z.object({
  success: z.boolean(),
  data: z.object({
    optimizationLevels: z.array(z.object({
      level: OptimizationLevelSchema,
      description: z.string(),
      improvementFactor: z.number(),
      recommendedFor: z.string()
    })),
    domains: z.array(z.object({
      domain: DomainSchema,
      description: z.string(),
      focusAreas: z.array(z.string())
    })),
    techniques: z.array(z.object({
      name: z.string(),
      description: z.string(),
      benefits: z.array(z.string())
    }))
  }),
  timestamp: z.string().datetime()
});

// Validation helper functions
export function validateOptimizeRequest(data: unknown) {
  return OptimizeRequestSchema.safeParse(data);
}

export function validateDeepSeekResponse(data: unknown) {
  return DeepSeekResponseSchema.safeParse(data);
}

export function validateOptimizeResponse(data: unknown) {
  return OptimizeResponseSchema.safeParse(data);
}

export function validateStatsResponse(data: unknown) {
  return StatsResponseSchema.safeParse(data);
}

export function validateFeaturesResponse(data: unknown) {
  return FeaturesResponseSchema.safeParse(data);
}

// Export the OptimizationResult type
export type { OptimizationResult };

// Type exports
export type OptimizeRequest = z.infer<typeof OptimizeRequestSchema>;
export type OptimizeResponse = z.infer<typeof OptimizeResponseSchema>;
export type StatsResponse = z.infer<typeof StatsResponseSchema>;
export type FeaturesResponse = z.infer<typeof FeaturesResponseSchema>;
export type OptimizationRequestRecord = z.infer<typeof OptimizationRequestRecordSchema>;
export type OptimizationAnalysisRecord = z.infer<typeof OptimizationAnalysisRecordSchema>;
export type OptimizationVariationRecord = z.infer<typeof OptimizationVariationRecordSchema>;
export type ApiLogRecord = z.infer<typeof ApiLogRecordSchema>;

// DeepSeek Response type
export type OptimizationResult = z.infer<typeof DeepSeekResponseSchema> & {
  improvementScore: number;
};