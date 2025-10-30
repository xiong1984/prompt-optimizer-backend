import { randomUUID } from 'crypto';
import { Request } from 'express';
import { z } from 'zod';

// Generate unique ID
export function generateId(): string {
  return randomUUID();
}

// Generate request ID for tracing
export function generateRequestId(): string {
  return `req_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

// Calculate processing time
export function calculateProcessingTime(startTime: number): number {
  return Date.now() - startTime;
}

// Format error response
export function formatErrorResponse(
  code: string,
  message: string,
  requestId: string,
  statusCode: number = 400
) {
  return {
    success: false,
    error: {
      code,
      message
    },
    timestamp: new Date().toISOString(),
    requestId
  };
}

// Format success response
export function formatSuccessResponse<T>(
  data: T,
  requestId: string,
  statusCode: number = 200
) {
  return {
    success: true,
    data,
    timestamp: new Date().toISOString(),
    requestId
  };
}

// Sanitize user input
export function sanitizeInput(input: string): string {
  return input
    .trim()
    .replace(/[\x00-\x1F\x7F]/g, '') // Remove control characters
    .replace(/\s+/g, ' ') // Normalize whitespace
    .slice(0, 10000); // Limit length
}

// Extract IP address from request
export function getClientIP(req: Request): string {
  return (
    req.ip ||
    req.headers['x-forwarded-for'] as string ||
    req.headers['x-real-ip'] as string ||
    req.connection.remoteAddress ||
    'unknown'
  );
}

// Extract user agent from request
export function getUserAgent(req: Request): string {
  return req.headers['user-agent'] || 'unknown';
}

// Validate and parse domain
export function parseDomain(domain: unknown): string {
  const validDomains = ['technology', 'business', 'education', 'creative', 'research', 'general'];
  const domainStr = String(domain).toLowerCase().trim();
  return validDomains.includes(domainStr) ? domainStr : 'general';
}

// Validate and parse optimization level
export function parseOptimizationLevel(level: unknown): string {
  const validLevels = ['basic', 'standard', 'advanced', 'expert'];
  const levelStr = String(level).toLowerCase().trim();
  return validLevels.includes(levelStr) ? levelStr : 'standard';
}

// Calculate improvement factor based on level
export function getImprovementFactor(level: string): number {
  const factors = {
    basic: 1.2,
    standard: 1.5,
    advanced: 2.0,
    expert: 2.5
  };
  return factors[level as keyof typeof factors] || 1.5;
}

// Get domain-specific focus areas
export function getDomainFocusAreas(domain: string): string[] {
  const focusAreas = {
    technology: [
      'Technical accuracy and precision',
      'Implementation details and code examples',
      'System architecture and design patterns',
      'Performance and scalability considerations'
    ],
    business: [
      'ROI and business impact',
      'Stakeholder alignment and communication',
      'Metrics and measurable outcomes',
      'Strategic objectives and competitive advantage'
    ],
    education: [
      'Learning objectives and outcomes',
      'Clarity of concepts and explanations',
      'Pedagogical effectiveness and engagement',
      'Knowledge retention and practical application'
    ],
    creative: [
      'Originality and innovation',
      'Emotional impact and engagement',
      'Artistic expression and aesthetics',
      'Creativity and imaginative thinking'
    ],
    research: [
      'Methodological rigor and validity',
      'Data analysis and interpretation',
      'Academic standards and reproducibility',
      'Critical thinking and evidence-based reasoning'
    ],
    general: [
      'Clarity and comprehensibility',
      'Logical structure and organization',
      'Actionability and practical value',
      'Engagement and effectiveness'
    ]
  };

  return focusAreas[domain as keyof typeof focusAreas] || focusAreas.general;
}

// Get optimization techniques descriptions
export function getOptimizationTechniques(): Array<{
  name: string;
  description: string;
  benefits: string[];
}> {
  return [
    {
      name: 'Specificity Enhancement',
      description: 'Adding concrete details, metrics, and specific parameters',
      benefits: ['Reduces ambiguity', 'Improves output quality', 'Enables consistent results']
    },
    {
      name: 'Context Enrichment',
      description: 'Providing background information, constraints, and relevant details',
      benefits: ['Better contextual understanding', 'More relevant responses', 'Reduced misunderstandings']
    },
    {
      name: 'Action-Oriented Framing',
      description: 'Structuring prompts to elicit specific actions and deliverables',
      benefits: ['Clearer expected outcomes', 'More actionable responses', 'Better task completion']
    },
    {
      name: 'Role-Based Optimization',
      description: 'Assigning specific roles or perspectives to frame the response',
      benefits: 'Expertise-appropriate responses, Consistent tone and style, Professional quality output'
    },
    {
      name: 'Constraint Definition',
      description: 'Establishing clear boundaries, limitations, and requirements',
      benefits: ['Focused responses', 'Prevents scope creep', 'Ensures compliance with requirements']
    },
    {
      name: 'Format Structure',
      description: 'Specifying output format, organization, and presentation requirements',
      benefits: ['Consistent structure', 'Easy processing', 'Better readability']
    }
  ];
}

// Calculate text statistics
export function calculateTextStats(text: string) {
  const words = text.trim().split(/\s+/).filter(word => word.length > 0);
  const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 0);
  const paragraphs = text.split(/\n\n+/).filter(p => p.trim().length > 0);

  return {
    characterCount: text.length,
    wordCount: words.length,
    sentenceCount: sentences.length,
    paragraphCount: paragraphs.length,
    averageWordsPerSentence: sentences.length > 0 ? words.length / sentences.length : 0,
    averageSentencesPerParagraph: paragraphs.length > 0 ? sentences.length / paragraphs.length : 0
  };
}

// Validate JSON structure
export function isValidJSON(str: string): boolean {
  try {
    JSON.parse(str);
    return true;
  } catch {
    return false;
  }
}

// Retry helper function
export async function retryAsync<T>(
  fn: () => Promise<T>,
  maxRetries: number = 3,
  delays: number[] = [1000, 2000, 4000]
): Promise<T> {
  let lastError: Error;

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error instanceof Error ? error : new Error('Unknown error');

      if (attempt < maxRetries) {
        const delay = delays[attempt] || delays[delays.length - 1];
        await new Promise(resolve => setTimeout(resolve, delay));
      }
    }
  }

  throw lastError!;
}

// Rate limiting helper
export function createRateLimitKey(prefix: string, identifier: string): string {
  return `${prefix}:${identifier}`;
}

// Logging helper
export function createLogContext(req: Request, additional?: Record<string, any>) {
  return {
    requestId: req.id,
    method: req.method,
    url: req.url,
    userAgent: getUserAgent(req),
    ip: getClientIP(req),
    timestamp: new Date().toISOString(),
    ...additional
  };
}

// Validation helper with detailed error reporting
export function validateWithZod<T>(schema: z.ZodSchema<T>, data: unknown): {
  success: boolean;
  data?: T;
  errors?: string[];
} {
  const result = schema.safeParse(data);

  if (result.success) {
    return {
      success: true,
      data: result.data
    };
  }

  const errors = result.error.issues.map(issue =>
    `${issue.path.join('.')}: ${issue.message}`
  );

  return {
    success: false,
    errors
  };
}