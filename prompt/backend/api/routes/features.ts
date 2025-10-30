import { Router } from 'express';
import {
  formatSuccessResponse,
  formatErrorResponse,
  generateId,
  getDomainFocusAreas,
  getOptimizationTechniques
} from '../../lib/utils.js';
import { validateFeaturesResponse } from '../../lib/schemas.js';
import { logger } from '../../lib/logger.js';

const router = Router();

// GET /api/features - Get available features and capabilities
router.get('/', async (req: express.Request, res: express.Response) => {
  const requestId = generateId();

  try {
    logger.info('Fetching features', { requestId });

    const featuresData = {
      optimizationLevels: [
        {
          level: 'basic',
          description: 'Essential improvements to prompt clarity, structure, and basic effectiveness',
          improvementFactor: 1.2,
          recommendedFor: 'Simple prompts needing basic refinement, quick improvements, everyday use'
        },
        {
          level: 'standard',
          description: 'Comprehensive optimization with enhanced specificity, context, and actionable elements',
          improvementFactor: 1.5,
          recommendedFor: 'Most use cases, professional applications, balanced optimization'
        },
        {
          level: 'advanced',
          description: 'Expert-level transformation with sophisticated techniques and comprehensive enhancement',
          improvementFactor: 2.0,
          recommendedFor: 'Critical applications, complex scenarios, maximum quality requirements'
        },
        {
          level: 'expert',
          description: 'World-class optimization utilizing advanced AI techniques for exceptional results',
          improvementFactor: 2.5,
          recommendedFor: 'High-stakes applications, research, enterprise solutions, premium quality'
        }
      ],
      domains: [
        {
          domain: 'technology',
          description: 'Software development, IT, engineering, and technical applications',
          focusAreas: getDomainFocusAreas('technology')
        },
        {
          domain: 'business',
          description: 'Corporate strategy, marketing, operations, and business processes',
          focusAreas: getDomainFocusAreas('business')
        },
        {
          domain: 'education',
          description: 'Learning, teaching, academic content, and educational materials',
          focusAreas: getDomainFocusAreas('education')
        },
        {
          domain: 'creative',
          description: 'Artistic content, creative writing, design, and imaginative projects',
          focusAreas: getDomainFocusAreas('creative')
        },
        {
          domain: 'research',
          description: 'Scientific research, data analysis, academic studies, and investigations',
          focusAreas: getDomainFocusAreas('research')
        },
        {
          domain: 'general',
          description: 'Universal applications and cross-domain optimization',
          focusAreas: getDomainFocusAreas('general')
        }
      ],
      techniques: getOptimizationTechniques()
    };

    // Validate response
    const validation = validateFeaturesResponse({
      success: true,
      data: featuresData,
      timestamp: new Date().toISOString()
    });

    if (!validation.success) {
      logger.error('Features response validation failed', {
        requestId,
        errors: validation.errors
      });
      throw new Error('Internal error: Invalid response format');
    }

    logger.info('Features retrieved successfully', {
      requestId,
      levelsCount: featuresData.optimizationLevels.length,
      domainsCount: featuresData.domains.length,
      techniquesCount: featuresData.techniques.length
    });

    res.json(formatSuccessResponse(featuresData, requestId));

  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';

    logger.error('Failed to fetch features', {
      requestId,
      error: errorMessage
    });

    res.status(500).json(formatErrorResponse(
      'FEATURES_FETCH_FAILED',
      errorMessage,
      requestId
    ));
  }
});

// GET /api/features/domains/:domain - Get specific domain information
router.get('/domains/:domain', async (req: express.Request, res: express.Response) => {
  const requestId = generateId();
  const domain = req.params.domain;

  try {
    const validDomains = ['technology', 'business', 'education', 'creative', 'research', 'general'];

    if (!validDomains.includes(domain)) {
      return res.status(400).json(formatErrorResponse(
        'INVALID_DOMAIN',
        `Invalid domain. Valid domains are: ${validDomains.join(', ')}`,
        requestId
      ));
    }

    const domainInfo = {
      domain,
      description: getDomainDescription(domain),
      focusAreas: getDomainFocusAreas(domain),
      commonOptimizations: getCommonOptimizations(domain),
      bestPractices: getBestPractices(domain)
    };

    logger.info('Domain information retrieved', {
      requestId,
      domain
    });

    res.json(formatSuccessResponse(domainInfo, requestId));

  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';

    logger.error('Failed to fetch domain information', {
      requestId,
      domain,
      error: errorMessage
    });

    res.status(500).json(formatErrorResponse(
      'DOMAIN_INFO_FAILED',
      errorMessage,
      requestId
    ));
  }
});

// GET /api/features/techniques - Get detailed optimization techniques
router.get('/techniques', async (req: express.Request, res: express.Response) => {
  const requestId = generateId();

  try {
    const techniques = getOptimizationTechniques();
    const detailedTechniques = techniques.map(technique => ({
      ...technique,
      examples: getTechniqueExamples(technique.name),
      useCases: getTechniqueUseCases(technique.name),
      relatedTechniques: getRelatedTechniques(technique.name)
    }));

    logger.info('Detailed techniques retrieved', {
      requestId,
      techniquesCount: detailedTechniques.length
    });

    res.json(formatSuccessResponse(detailedTechniques, requestId));

  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';

    logger.error('Failed to fetch techniques', {
      requestId,
      error: errorMessage
    });

    res.status(500).json(formatErrorResponse(
      'TECHNIQUES_FETCH_FAILED',
      errorMessage,
      requestId
    ));
  }
});

// Helper functions
function getDomainDescription(domain: string): string {
  const descriptions = {
    technology: 'Technical applications including software development, system architecture, coding, and IT-related tasks',
    business: 'Business contexts including strategy, marketing, operations, management, and organizational processes',
    education: 'Educational content, learning materials, teaching methods, and academic applications',
    creative: 'Creative endeavors including writing, art, design, storytelling, and imaginative projects',
    research: 'Research activities, scientific inquiry, data analysis, academic studies, and investigation',
    general: 'Universal applications that work across all domains and general-purpose optimization'
  };

  return descriptions[domain as keyof typeof descriptions] || descriptions.general;
}

function getCommonOptimizations(domain: string): string[] {
  const optimizations = {
    technology: [
      'Add specific technical requirements and constraints',
      'Include implementation details and environment context',
      'Specify programming languages, frameworks, and tools',
      'Define performance and scalability requirements'
    ],
    business: [
      'Specify business objectives and success metrics',
      'Include stakeholder information and requirements',
      'Add timeline and resource constraints',
      'Define expected outcomes and deliverables'
    ],
    education: [
      'Define learning objectives and target audience',
      'Include prerequisite knowledge and skills',
      'Specify teaching methods and materials',
      'Add assessment criteria and feedback methods'
    ],
    creative: [
      'Define creative constraints and objectives',
      'Include target audience and medium specifics',
      'Specify style, tone, and artistic requirements',
      'Add inspiration sources and reference materials'
    ],
    research: [
      'Define research questions and hypotheses',
      'Include methodology and data requirements',
      'Specify analytical frameworks and validation criteria',
      'Add ethical considerations and limitations'
    ],
    general: [
      'Clarify purpose and expected outcomes',
      'Add relevant context and background information',
      'Specify constraints and requirements',
      'Define success criteria and evaluation methods'
    ]
  };

  return optimizations[domain as keyof typeof optimizations] || optimizations.general;
}

function getBestPractices(domain: string): string[] {
  const practices = {
    technology: [
      'Be specific about technologies and versions',
      'Include error handling and edge cases',
      'Define input/output specifications clearly',
      'Consider scalability and performance implications'
    ],
    business: [
      'Focus on measurable outcomes and ROI',
      'Consider all relevant stakeholders',
      'Include risk assessment and mitigation',
      'Define clear timelines and milestones'
    ],
    education: [
      'Align with learning objectives',
      'Use clear, accessible language',
      'Include practical examples and exercises',
      'Provide clear progression paths'
    ],
    creative: [
      'Balance creativity with practical constraints',
      'Provide clear inspiration and direction',
      'Consider audience and medium appropriateness',
      'Include revision and refinement criteria'
    ],
    research: [
      'Ensure methodological rigor',
      'Include proper controls and validation',
      'Consider reproducibility and transparency',
      'Address ethical implications'
    ],
    general: [
      'Be clear and specific',
      'Provide sufficient context',
      'Define constraints and boundaries',
      'Include success criteria'
    ]
  };

  return practices[domain as keyof typeof practices] || practices.general;
}

function getTechniqueExamples(techniqueName: string): string[] {
  const examples = {
    'Specificity Enhancement': [
      'Instead of: "Write about marketing"',
      'Use: "Write a 500-word blog post about digital marketing strategies for small businesses in 2024"'
    ],
    'Context Enrichment': [
      'Add: "Target audience: marketing managers at companies with 50-200 employees"',
      'Add: "Budget range: $5,000-$10,000 monthly marketing spend"'
    ],
    'Action-Oriented Framing': [
      'Start with: "Create a step-by-step guide that..."',
      'Include: "The reader should be able to..."'
    ]
  };

  return examples[techniqueName as keyof typeof examples] || [];
}

function getTechniqueUseCases(techniqueName: string): string[] {
  const useCases = {
    'Specificity Enhancement': [
      'When prompts are too vague or general',
      'When multiple interpretations are possible',
      'When precision is critical for the outcome'
    ],
    'Context Enrichment': [
      'When background information is essential',
      'When cultural or environmental factors matter',
      'When stakeholder context influences the response'
    ],
    'Action-Oriented Framing': [
      'When specific deliverables are needed',
      'When procedural guidance is important',
      'When step-by-step outputs are preferred'
    ]
  };

  return useCases[techniqueName as keyof typeof useCases] || [];
}

function getRelatedTechniques(techniqueName: string): string[] {
  const related = {
    'Specificity Enhancement': ['Constraint Definition', 'Context Enrichment'],
    'Context Enrichment': ['Role-Based Optimization', 'Specificity Enhancement'],
    'Action-Oriented Framing': ['Format Structure', 'Constraint Definition'],
    'Constraint Definition': ['Specificity Enhancement', 'Format Structure'],
    'Role-Based Optimization': ['Context Enrichment', 'Format Structure'],
    'Format Structure': ['Action-Oriented Framing', 'Role-Based Optimization']
  };

  return related[techniqueName as keyof typeof related] || [];
}

export { router as featuresRouter };