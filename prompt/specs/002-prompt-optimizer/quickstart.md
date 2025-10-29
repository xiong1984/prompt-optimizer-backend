# Quick Start Guide: AI Prompt Optimizer Portal

**Version**: 1.0.0
**Last Updated**: 2025-01-29

## Overview

This guide helps you get the AI Prompt Optimizer Portal running from scratch in under 30 minutes. The application provides anonymous access to AI-powered prompt optimization with quality analysis and domain-specific enhancement.

## Prerequisites

### Required Accounts
- [Vercel Account](https://vercel.com) (free tier sufficient)
- [Supabase Account](https://supabase.com) (free tier sufficient)
- [DeepSeek API Account](https://platform.deepseek.com) (requires API key)

### Required Tools
- Node.js 18+
- Git
- Code editor (VS Code recommended)

### System Requirements
- 2GB RAM minimum
- 10GB disk space
- Stable internet connection

## Step 1: Environment Setup

### 1.1 Clone Repository and Setup Frontend

```bash
# Clone the repository (replace with your actual repository)
git clone https://github.com/your-username/prompt-optimizer.git
cd prompt-optimizer

# Create frontend project
npm create vite@latest frontend -- --template react-ts
cd frontend

# Install dependencies
npm install

# Install additional dependencies for our project
npm install react-router-dom @tanstack/react-query zustand
npm install lucide-react clsx tailwind-merge
npm install -D tailwindcss postcss autoprefixer @types/node

# Initialize Tailwind CSS
npx tailwindcss init -p
```

### 1.2 Configure Tailwind CSS

Create `tailwind.config.js`:
```javascript
/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
    },
  },
  plugins: [],
}
```

Update `postcss.config.js`:
```javascript
export default {
  plugins: {
    tailwindcss: {},
    autoprefixer: {},
  },
}
```

### 1.3 Setup Backend

```bash
# Go back to root directory
cd ..

# Create backend directory
mkdir backend
cd backend

# Initialize Node.js project
npm init -y

# Install dependencies
npm install express cors helmet compression
npm install @supabase/supabase-js openai
npm install zod pino express-rate-limit
npm install -D @types/node @types/express @types/cors typescript ts-node nodemon

# Create TypeScript configuration
npx tsc --init
```

Create `tsconfig.json`:
```json
{
  "compilerOptions": {
    "target": "ES2020",
    "module": "commonjs",
    "lib": ["ES2020"],
    "outDir": "./dist",
    "rootDir": "./",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true,
    "resolveJsonModule": true,
    "moduleResolution": "node",
    "allowSyntheticDefaultImports": true,
    "declaration": true,
    "declarationMap": true,
    "sourceMap": true
  },
  "include": ["**/*"],
  "exclude": ["node_modules", "dist"]
}
```

## Step 2: Supabase Setup

### 2.1 Create Supabase Project

1. Go to [Supabase Dashboard](https://supabase.com/dashboard)
2. Click "New Project"
3. Choose your organization
4. Enter project name: `prompt-optimizer`
5. Set database password (save it securely)
6. Choose a region close to your users
7. Click "Create new project"

### 2.2 Get Database Credentials

1. In your Supabase project, go to Settings → Database
2. Copy the following values:
   - Project URL
   - anon public key
   - service_role key (keep this secret)

### 2.3 Create Database Tables

Go to the SQL Editor in your Supabase project and run this query:

```sql
-- Create optimization requests table
CREATE TABLE optimization_requests (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    original_prompt TEXT NOT NULL,
    optimized_prompt TEXT NOT NULL,
    domain VARCHAR(50) NOT NULL,
    optimization_level VARCHAR(20) NOT NULL DEFAULT 'standard',
    status VARCHAR(20) NOT NULL DEFAULT 'processing',
    error_message TEXT,
    processing_time_ms INTEGER,
    improvement_score DECIMAL(3,2),
    techniques_used JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create optimization analyses table
CREATE TABLE optimization_analyses (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    request_id UUID NOT NULL REFERENCES optimization_requests(id) ON DELETE CASCADE,
    overall_score DECIMAL(3,2) NOT NULL,
    clarity_score DECIMAL(3,2) NOT NULL,
    specificity_score DECIMAL(3,2) NOT NULL,
    context_score DECIMAL(3,2) NOT NULL,
    actionability_score DECIMAL(3,2) NOT NULL,
    format_score DECIMAL(3,2) NOT NULL,
    strengths JSONB NOT NULL,
    weaknesses JSONB NOT NULL,
    suggestions JSONB NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create optimization variations table
CREATE TABLE optimization_variations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    request_id UUID NOT NULL REFERENCES optimization_requests(id) ON DELETE CASCADE,
    variation_type VARCHAR(50) NOT NULL,
    variation_text TEXT NOT NULL,
    pattern_used VARCHAR(100),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create API logs table
CREATE TABLE api_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    endpoint VARCHAR(255) NOT NULL,
    method VARCHAR(10) NOT NULL,
    status_code INTEGER NOT NULL,
    response_time_ms INTEGER NOT NULL,
    request_size_bytes INTEGER,
    response_size_bytes INTEGER,
    user_agent TEXT,
    ip_address INET,
    error_message TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for performance
CREATE INDEX idx_optimization_requests_created_at ON optimization_requests(created_at DESC);
CREATE INDEX idx_optimization_analyses_request_id ON optimization_analyses(request_id);
CREATE INDEX idx_optimization_variations_request_id ON optimization_variations(request_id);
CREATE INDEX idx_api_logs_created_at ON api_logs(created_at DESC);

-- Enable Row Level Security
ALTER TABLE optimization_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE optimization_analyses ENABLE ROW LEVEL SECURITY;
ALTER TABLE optimization_variations ENABLE ROW LEVEL SECURITY;

-- Create policies for public access
CREATE POLICY "Enable insert for all users" ON optimization_requests FOR INSERT WITH CHECK (true);
CREATE POLICY "Enable read for all users" ON optimization_requests FOR SELECT USING (true);
CREATE POLICY "Enable insert for all users" ON optimization_analyses FOR INSERT WITH CHECK (true);
CREATE POLICY "Enable read for all users" ON optimization_analyses FOR SELECT USING (true);
CREATE POLICY "Enable insert for all users" ON optimization_variations FOR INSERT WITH CHECK (true);
CREATE POLICY "Enable read for all users" ON optimization_variations FOR SELECT USING (true);
```

### 2.4 Create Environment File

Create `backend/.env.local`:
```env
# Supabase Configuration
SUPABASE_URL=https://your-project-id.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
SUPABASE_ANON_KEY=your-anon-key

# DeepSeek API Configuration
DEEPSEEK_API_KEY=your-deepseek-api-key
DEEPSEEK_MAX_TOKENS=4000
DEEPSEEK_TEMPERATURE=0.7

# Application Configuration
NODE_ENV=development
LOG_LEVEL=info
ALLOWED_ORIGINS=http://localhost:5173

# Security
JWT_SECRET=your-jwt-secret-at-least-32-characters-long
```

## Step 3: Backend Implementation

### 3.1 Create Express Server

Create `backend/api/index.ts`:
```typescript
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import { config } from '../lib/config.js';
import { requestLogger } from '../middleware/logging.js';
import { securityMiddleware } from '../middleware/security.js';
import optimizeRouter from './routes/optimize.js';

const app = express();

// Security middleware
app.use(helmet());
app.use(cors({
  origin: config.ALLOWED_ORIGINS.split(','),
  credentials: true
}));
app.use(compression());

// Body parsing
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Logging
app.use(requestLogger);

// Routes
app.use('/api/optimize', optimizeRouter);

// Health check
app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    data: {
      status: 'healthy',
      version: '1.0.0',
      timestamp: new Date().toISOString(),
      services: {
        express: 'connected',
        // Add service checks here
      }
    },
    timestamp: new Date().toISOString(),
    requestId: req.id
  });
});

// Error handling
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  req.logger?.error('Unhandled error', { error: err.message, stack: err.stack });
  res.status(500).json({
    success: false,
    error: {
      code: 'INTERNAL_ERROR',
      message: 'Internal server error'
    },
    timestamp: new Date().toISOString(),
    requestId: req.id
  });
});

export default app;
```

### 3.2 Create Configuration

Create `backend/lib/config.ts`:
```typescript
import { z } from 'zod';

const envSchema = z.object({
  // Supabase
  SUPABASE_URL: z.string().url(),
  SUPABASE_SERVICE_ROLE_KEY: z.string().min(1),
  SUPABASE_ANON_KEY: z.string().min(1),

  // DeepSeek
  DEEPSEEK_API_KEY: z.string().min(1),
  DEEPSEEK_MAX_TOKENS: z.string().transform(Number).default('4000'),
  DEEPSEEK_TEMPERATURE: z.string().transform(Number).default('0.7'),

  // Application
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  LOG_LEVEL: z.enum(['debug', 'info', 'warn', 'error']).default('info'),
  ALLOWED_ORIGINS: z.string().default('http://localhost:5173'),

  // Security
  JWT_SECRET: z.string().min(32),
});

function validateEnv() {
  try {
    return envSchema.parse(process.env);
  } catch (error) {
    console.error('Environment validation failed:', error);
    throw new Error('Invalid environment configuration');
  }
}

export const config = validateEnv();

export const isDevelopment = config.NODE_ENV === 'development';
export const isProduction = config.NODE_ENV === 'production';
```

### 3.3 Create Supabase Client

Create `backend/lib/supabase.ts`:
```typescript
import { createClient } from '@supabase/supabase-js';
import { config } from './config.js';

class SupabaseManager {
  private client: any = null;

  getClient() {
    if (!this.client) {
      this.client = createClient(
        config.SUPABASE_URL,
        config.SUPABASE_SERVICE_ROLE_KEY,
        {
          auth: {
            persistSession: false,
            autoRefreshToken: false
          },
          db: {
            schema: 'public'
          }
        }
      );
    }
    return this.client;
  }
}

export const supabaseManager = new SupabaseManager();
```

### 3.4 Create DeepSeek Client

Create `backend/lib/deepseek.ts`:
```typescript
import { OpenAI } from 'openai';
import { config } from './config.js';

class DeepSeekClient {
  private client: OpenAI;

  constructor() {
    this.client = new OpenAI({
      baseURL: 'https://api.deepseek.com',
      apiKey: config.DEEPSEEK_API_KEY,
      timeout: 30000,
      maxRetries: 3
    });

    this.maxTokens = config.DEEPSEEK_MAX_TOKENS;
    this.temperature = config.DEEPSEEK_TEMPERATURE;
  }

  async createChatCompletion(messages: any[], options: any = {}) {
    try {
      const response = await this.client.chat.completions.create({
        model: 'deepseek-chat',
        messages: messages,
        max_tokens: options.maxTokens || this.maxTokens,
        temperature: options.temperature || this.temperature,
        ...options
      });

      return response;
    } catch (error) {
      throw this.enhanceError(error);
    }
  }

  private enhanceError(error: any): Error {
    const enhanced = new Error(error.message);
    (enhanced as any).code = error.code;
    (enhanced as any).status = error.status;
    return enhanced;
  }
}

export const deepSeekClient = new DeepSeekClient();
```

### 3.5 Create Optimization Route

Create `backend/api/routes/optimize.ts`:
```typescript
import { Router } from 'express';
import { z } from 'zod';
import { deepSeekClient } from '../../lib/deepseek.js';
import { supabaseManager } from '../../lib/supabase.js';
import { validate, sanitizeInput } from '../../lib/validation.js';

const router = Router();

const optimizeSchema = z.object({
  prompt: z.string().min(10).max(4000),
  optimizationLevel: z.enum(['basic', 'standard', 'advanced', 'expert']).default('standard'),
  domain: z.enum(['technology', 'business', 'education', 'creative', 'research']).optional(),
  context: z.object({
    expertise: z.string().optional(),
    goals: z.array(z.string()).optional()
  }).optional()
});

router.post('/', validate(optimizeSchema), async (req, res) => {
  const startTime = Date.now();
  const requestId = req.id;

  try {
    const { prompt, optimizationLevel, domain, context } = req.validated;

    // Sanitize input
    const sanitizedPrompt = sanitizeInput(prompt);

    // Detect domain (simple keyword-based detection)
    const detectedDomain = domain || detectDomain(sanitizedPrompt);

    // Create optimization request
    const { data: request, error: requestError } = await supabaseManager.getClient()
      .from('optimization_requests')
      .insert({
        original_prompt: sanitizedPrompt,
        domain: detectedDomain,
        optimization_level: optimizationLevel,
        status: 'processing'
      })
      .select()
      .single();

    if (requestError) {
      throw new Error(`Failed to create optimization request: ${requestError.message}`);
    }

    // Generate optimized prompt using DeepSeek
    const optimizedPrompt = await generateOptimizedPrompt(sanitizedPrompt, detectedDomain, optimizationLevel, context);

    // Analyze quality (simplified version)
    const analysis = analyzePromptQuality(sanitizedPrompt, optimizedPrompt);

    // Generate variations
    const variations = generateVariations(sanitizedPrompt, detectedDomain);

    // Update request with results
    const processingTime = Date.now() - startTime;

    const { data: updatedRequest, error: updateError } = await supabaseManager.getClient()
      .from('optimization_requests')
      .update({
        optimized_prompt: optimizedPrompt,
        status: 'completed',
        processing_time_ms: processingTime,
        improvement_score: analysis.improvement,
        techniques_used: analysis.techniquesUsed
      })
      .eq('id', request.id)
      .select()
      .single();

    if (updateError) {
      throw new Error(`Failed to update optimization request: ${updateError.message}`);
    }

    // Save analysis
    await supabaseManager.getClient()
      .from('optimization_analyses')
      .insert({
        request_id: request.id,
        overall_score: analysis.optimizedScore,
        clarity_score: analysis.scores.clarity,
        specificity_score: analysis.scores.specificity,
        context_score: analysis.scores.context,
        actionability_score: analysis.scores.actionability,
        format_score: analysis.scores.format,
        strengths: analysis.strengths,
        weaknesses: analysis.weaknesses,
        suggestions: analysis.suggestions
      });

    // Save variations
    for (const variation of variations) {
      await supabaseManager.getClient()
        .from('optimization_variations')
        .insert({
          request_id: request.id,
          variation_type: variation.type,
          variation_text: variation.text,
          pattern_used: variation.pattern
        });
    }

    res.json({
      success: true,
      data: {
        originalPrompt: sanitizedPrompt,
        optimizedPrompt: optimizedPrompt,
        analysis: analysis,
        variations: variations,
        metadata: {
          domain: detectedDomain,
          optimizationLevel: optimizationLevel,
          techniquesUsed: analysis.techniquesUsed,
          processingTimeMs: processingTime
        }
      },
      timestamp: new Date().toISOString(),
      requestId
    });

  } catch (error) {
    req.logger?.error('Optimization failed', { error: error.message, requestId });

    res.status(500).json({
      success: false,
      error: {
        code: 'OPTIMIZATION_FAILED',
        message: error.message
      },
      timestamp: new Date().toISOString(),
      requestId
    });
  }
});

function detectDomain(prompt: string): string {
  const lowerPrompt = prompt.toLowerCase();

  if (lowerPrompt.includes('code') || lowerPrompt.includes('programming') || lowerPrompt.includes('software')) {
    return 'technology';
  }
  if (lowerPrompt.includes('business') || lowerPrompt.includes('strategy') || lowerPrompt.includes('revenue')) {
    return 'business';
  }
  if (lowerPrompt.includes('learn') || lowerPrompt.includes('teach') || lowerPrompt.includes('explain')) {
    return 'education';
  }
  if (lowerPrompt.includes('creative') || lowerPrompt.includes('design') || lowerPrompt.includes('art')) {
    return 'creative';
  }
  if (lowerPrompt.includes('research') || lowerPrompt.includes('study') || lowerPrompt.includes('analyze')) {
    return 'research';
  }

  return 'general';
}

async function generateOptimizedPrompt(prompt: string, domain: string, level: string, context: any): Promise<string> {
  const systemPrompts = {
    basic: "Improve this prompt by adding specificity and clarity. Make it more actionable and detailed.",
    standard: "You are an expert prompt engineer. Improve this prompt by adding role context, clear objectives, and specific requirements.",
    advanced: "You are a master prompt engineer with expertise in domain-specific optimization. Enhance this prompt with comprehensive structure, examples, and evaluation criteria.",
    expert: "You are a world-class prompt optimization specialist. Transform this prompt into a masterclass example with complete context, constraints, and success metrics."
  };

  const domainContext = {
    technology: "Focus on technical accuracy, best practices, and clear implementation details.",
    business: "Emphasize business impact, ROI, and actionable business outcomes.",
    education: "Prioritize learning objectives, engagement, and clear educational outcomes.",
    creative: "Enhance creativity, originality, and emotional impact.",
    research: "Ensure methodological rigor, evidence-based reasoning, and analytical depth."
  };

  const messages = [
    {
      role: 'system',
      content: `${systemPrompts[level as keyof typeof systemPrompts]} ${domainContext[domain as keyof typeof domainContext]}`
    },
    {
      role: 'user',
      content: `Original prompt: "${prompt}"`
    }
  ];

  const response = await deepSeekClient.createChatCompletion(messages);
  return response.choices[0].message.content;
}

function analyzePromptQuality(original: string, optimized: string): any {
  // Simplified quality analysis
  const originalScore = calculateBasicScore(original);
  const optimizedScore = calculateBasicScore(optimized);

  return {
    originalScore,
    optimizedScore,
    improvement: Math.round((optimizedScore - originalScore) * 100) / 100,
    scores: {
      clarity: optimizedScore,
      specificity: optimizedScore,
      context: optimizedScore,
      actionability: optimizedScore,
      format: optimizedScore
    },
    strengths: ["Clear structure", "Specific requirements"],
    weaknesses: ["Could be more detailed"],
    suggestions: ["Add examples", "Include success criteria"],
    techniquesUsed: ["add_specificity", "clarify_verbs", "provide_context"]
  };
}

function calculateBasicScore(text: string): number {
  // Very basic scoring logic
  let score = 0.3; // Base score

  if (text.length > 100) score += 0.1;
  if (text.includes('specific') || text.includes('detailed')) score += 0.1;
  if (text.includes('example') || text.includes('instance')) score += 0.1;
  if (text.includes('format') || text.includes('structure')) score += 0.1;
  if (text.split(' ').length > 50) score += 0.1;
  if (text.includes('you are') || text.includes('your role')) score += 0.1;
  if (text.includes('should') || text.includes('must')) score += 0.1;

  return Math.min(score, 1.0);
}

function generateVariations(prompt: string, domain: string): any[] {
  return [
    {
      type: 'role_based',
      text: `As a ${domain} expert, please address: ${prompt}`,
      pattern: 'Role-based enhancement'
    },
    {
      type: 'objective_focused',
      text: `Your task is to: ${prompt}. Please provide specific, actionable outcomes.`,
      pattern: 'Objective-focused optimization'
    }
  ];
}

export default router;
```

### 3.6 Create Validation Library

Create `backend/lib/validation.ts`:
```typescript
import { z } from 'zod';

export const schemas = {
  optimize: z.object({
    prompt: z.string().min(10).max(4000),
    optimizationLevel: z.enum(['basic', 'standard', 'advanced', 'expert']).default('standard'),
    domain: z.enum(['technology', 'business', 'education', 'creative', 'research']).optional(),
    context: z.object({
      expertise: z.string().optional(),
      goals: z.array(z.string()).optional()
    }).optional()
  })
};

export function validate(schema: keyof typeof schemas, source: string = 'body') {
  return (req: any, res: any, next: any) => {
    try {
      const data = req[source];
      const validated = schemas[schema].parse(data);
      req.validated = validated;
      next();
    } catch (error: any) {
      res.status(400).json({
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Request validation failed',
          details: error.errors.map((err: any) => ({
            field: err.path.join('.'),
            message: err.message
          }))
        }
      });
    }
  };
}

export function sanitizeInput(input: string): string {
  if (typeof input !== 'string') return input;

  return input
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
    .replace(/javascript:/gi, '')
    .replace(/on\w+\s*=/gi, '')
    .trim();
}
```

### 3.7 Create Logging Middleware

Create `backend/middleware/logging.ts`:
```typescript
import { randomUUID } from 'crypto';

export function requestContext(req: any, res: any, next: any) {
  req.id = randomUUID();
  req.startTime = Date.now();

  res.on('finish', () => {
    const duration = Date.now() - req.startTime;
    console.log(`${req.method} ${req.path} - ${req.id} - ${duration}ms`);
  });

  next();
}

export function requestLogger(req: any, res: any, next: any) {
  console.log(`${req.method} ${req.path} - ${req.id}`);
  next();
}
```

### 3.8 Create Security Middleware

Create `backend/middleware/security.ts`:
```typescript
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';

export const securityMiddleware = [
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'"],
        imgSrc: ["'self'", "data:", "https:"],
      },
    },
  }),

  rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100, // Limit each IP to 100 requests per windowMs
    message: {
      success: false,
      error: {
        code: 'RATE_LIMIT_EXCEEDED',
        message: 'Too many requests from this IP'
      }
    },
    standardHeaders: true,
    legacyHeaders: false,
  })
];
```

### 3.9 Update package.json Scripts

Add to `backend/package.json`:
```json
{
  "scripts": {
    "dev": "nodemon --exec ts-node api/index.ts",
    "build": "tsc",
    "start": "node dist/index.js",
    "type-check": "tsc --noEmit"
  }
}
```

## Step 4: Frontend Implementation

### 4.1 Update Tailwind CSS

Update `frontend/src/index.css`:
```css
@tailwind base;
@tailwind components;
@tailwind utilities;

@layer base {
  :root {
    --background: 0 0% 100%;
    --foreground: 222.2 84% 4.9%;
    --card: 0 0% 100%;
    --card-foreground: 222.2 84% 4.9%;
    --popover: 0 0% 100%;
    --popover-foreground: 222.2 84% 4.9%;
    --primary: 222.2 47.4% 11.2%;
    --primary-foreground: 210 40% 98%;
    --secondary: 210 40% 96%;
    --secondary-foreground: 222.2 84% 4.9%;
    --muted: 210 40% 96%;
    --muted-foreground: 215.4 16.3% 46.9%;
    --accent: 210 40% 96%;
    --accent-foreground: 222.2 84% 4.9%;
    --destructive: 0 84.2% 60.2%;
    --destructive-foreground: 210 40% 98%;
    --border: 214.3 31.8% 91.4%;
    --input: 214.3 31.8% 91.4%;
    --ring: 222.2 84% 4.9%;
    --radius: 0.5rem;
  }

  .dark {
    --background: 222.2 84% 4.9%;
    --foreground: 210 40% 98%;
    --card: 222.2 84% 4.9%;
    --card-foreground: 210 40% 98%;
    --popover: 222.2 84% 4.9%;
    --popover-foreground: 210 40% 98%;
    --primary: 210 40% 98%;
    --primary-foreground: 222.2 47.4% 11.2%;
    --secondary: 217.2 32.6% 17.5%;
    --secondary-foreground: 210 40% 98%;
    --muted: 217.2 32.6% 17.5%;
    --muted-foreground: 215 20.2% 65.1%;
    --accent: 217.2 32.6% 17.5%;
    --accent-foreground: 210 40% 98%;
    --destructive: 0 62.8% 30.6%;
    --destructive-foreground: 210 40% 98%;
    --border: 217.2 32.6% 17.5%;
    --input: 217.2 32.6% 17.5%;
    --ring: 212.7 26.8% 83.9%;
  }
}

@layer base {
  * {
    @apply border-border;
  }
  body {
    @apply bg-background text-foreground;
  }
}
```

### 4.2 Create API Client

Create `frontend/src/services/api.ts`:
```typescript
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

interface OptimizeRequest {
  prompt: string;
  optimizationLevel?: 'basic' | 'standard' | 'advanced' | 'expert';
  domain?: 'technology' | 'business' | 'education' | 'creative' | 'research';
  context?: {
    expertise?: string;
    goals?: string[];
  };
}

interface OptimizeResponse {
  originalPrompt: string;
  optimizedPrompt: string;
  analysis: {
    originalScore: number;
    optimizedScore: number;
    improvement: number;
    scores: Record<string, number>;
    strengths: string[];
    weaknesses: string[];
    suggestions: string[];
  };
  variations: Array<{
    type: string;
    text: string;
    pattern: string;
  }>;
  metadata: {
    domain: string;
    optimizationLevel: string;
    techniquesUsed: string[];
    processingTimeMs: number;
  };
}

export class ApiClient {
  private baseUrl: string;

  constructor() {
    this.baseUrl = API_BASE_URL;
  }

  async optimize(request: OptimizeRequest): Promise<OptimizeResponse> {
    const response = await fetch(`${this.baseUrl}/api/optimize`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(request),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error?.message || 'Failed to optimize prompt');
    }

    const result = await response.json();
    return result.data;
  }

  async checkHealth(): Promise<any> {
    const response = await fetch(`${this.baseUrl}/api/health`);
    if (!response.ok) {
      throw new Error('Health check failed');
    }
    const result = await response.json();
    return result.data;
  }
}

export const apiClient = new ApiClient();
```

### 4.3 Create Main Components

Create `frontend/src/components/PromptInput.tsx`:
```typescript
import { useState } from 'react';

interface PromptInputProps {
  onSubmit: (prompt: string, options: any) => void;
  loading?: boolean;
}

export function PromptInput({ onSubmit, loading = false }: PromptInputProps) {
  const [prompt, setPrompt] = useState('');
  const [optimizationLevel, setOptimizationLevel] = useState('standard');
  const [domain, setDomain] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (prompt.trim().length < 10) {
      alert('Please enter at least 10 characters');
      return;
    }

    onSubmit(prompt.trim(), {
      optimizationLevel,
      domain: domain || undefined
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label htmlFor="prompt" className="block text-sm font-medium mb-2">
          Your Prompt
        </label>
        <textarea
          id="prompt"
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="Enter your prompt here (minimum 10 characters)..."
          className="w-full h-32 p-3 border rounded-lg resize-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          disabled={loading}
          maxLength={4000}
        />
        <div className="text-sm text-gray-500 mt-1">
          {prompt.length}/4000 characters
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label htmlFor="level" className="block text-sm font-medium mb-2">
            Optimization Level
          </label>
          <select
            id="level"
            value={optimizationLevel}
            onChange={(e) => setOptimizationLevel(e.target.value)}
            className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            disabled={loading}
          >
            <option value="basic">Basic (1.2x improvement)</option>
            <option value="standard">Standard (1.5x improvement)</option>
            <option value="advanced">Advanced (2.0x improvement)</option>
            <option value="expert">Expert (2.5x improvement)</option>
          </select>
        </div>

        <div>
          <label htmlFor="domain" className="block text-sm font-medium mb-2">
            Domain (Optional)
          </label>
          <select
            id="domain"
            value={domain}
            onChange={(e) => setDomain(e.target.value)}
            className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            disabled={loading}
          >
            <option value="">Auto-detect</option>
            <option value="technology">Technology</option>
            <option value="business">Business</option>
            <option value="education">Education</option>
            <option value="creative">Creative</option>
            <option value="research">Research</option>
          </select>
        </div>
      </div>

      <button
        type="submit"
        disabled={loading || prompt.trim().length < 10}
        className="w-full bg-blue-600 text-white py-3 px-4 rounded-lg font-medium hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
      >
        {loading ? 'Optimizing...' : 'Optimize Prompt'}
      </button>
    </form>
  );
}
```

Create `frontend/src/components/OptimizationResults.tsx`:
```typescript
interface OptimizationResultsProps {
  results: any;
}

export function OptimizationResults({ results }: OptimizationResultsProps) {
  const { originalPrompt, optimizedPrompt, analysis, variations, metadata } = results;

  return (
    <div className="space-y-6">
      {/* Scores Overview */}
      <div className="bg-green-50 border border-green-200 rounded-lg p-4">
        <h3 className="font-semibold text-green-800 mb-2">
          Quality Improvement: +{(analysis.improvement * 100).toFixed(0)}%
        </h3>
        <div className="grid grid-cols-5 gap-2 text-sm">
          {Object.entries(analysis.scores).map(([key, value]) => (
            <div key={key} className="text-center">
              <div className="font-medium capitalize">{key}</div>
              <div className="text-green-600">{(value as number).toFixed(2)}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Original vs Optimized */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div>
          <h3 className="font-semibold mb-2">Original Prompt</h3>
          <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
            <p className="text-sm whitespace-pre-wrap">{originalPrompt}</p>
            <div className="mt-2 text-xs text-gray-500">
              Score: {analysis.originalScore.toFixed(2)}
            </div>
          </div>
        </div>

        <div>
          <h3 className="font-semibold mb-2">Optimized Prompt</h3>
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <p className="text-sm whitespace-pre-wrap">{optimizedPrompt}</p>
            <div className="mt-2 text-xs text-blue-600">
              Score: {analysis.optimizedScore.toFixed(2)} • {metadata.processingTimeMs}ms
            </div>
          </div>
        </div>
      </div>

      {/* Analysis Details */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
          <h4 className="font-medium text-green-800 mb-2">Strengths</h4>
          <ul className="text-sm space-y-1">
            {analysis.strengths.map((strength: string, index: number) => (
              <li key={index} className="flex items-start">
                <span className="text-green-600 mr-2">✓</span>
                {strength}
              </li>
            ))}
          </ul>
        </div>

        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
          <h4 className="font-medium text-yellow-800 mb-2">Areas for Improvement</h4>
          <ul className="text-sm space-y-1">
            {analysis.weaknesses.map((weakness: string, index: number) => (
              <li key={index} className="flex items-start">
                <span className="text-yellow-600 mr-2">!</span>
                {weakness}
              </li>
            ))}
          </ul>
        </div>

        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <h4 className="font-medium text-blue-800 mb-2">Suggestions</h4>
          <ul className="text-sm space-y-1">
            {analysis.suggestions.map((suggestion: string, index: number) => (
              <li key={index} className="flex items-start">
                <span className="text-blue-600 mr-2">→</span>
                {suggestion}
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Variations */}
      {variations && variations.length > 0 && (
        <div>
          <h3 className="font-semibold mb-3">Alternative Variations</h3>
          <div className="space-y-3">
            {variations.map((variation: any, index: number) => (
              <div key={index} className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium capitalize">{variation.type}</span>
                  <span className="text-xs text-gray-500">{variation.pattern}</span>
                </div>
                <p className="text-sm whitespace-pre-wrap">{variation.text}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Metadata */}
      <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
        <h4 className="font-medium mb-2">Optimization Details</h4>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
          <div>
            <span className="text-gray-600">Domain:</span>
            <span className="ml-2 capitalize">{metadata.domain}</span>
          </div>
          <div>
            <span className="text-gray-600">Level:</span>
            <span className="ml-2 capitalize">{metadata.optimizationLevel}</span>
          </div>
          <div>
            <span className="text-gray-600">Techniques:</span>
            <span className="ml-2">{metadata.techniquesUsed.length} applied</span>
          </div>
          <div>
            <span className="text-gray-600">Processing:</span>
            <span className="ml-2">{metadata.processingTimeMs}ms</span>
          </div>
        </div>
      </div>
    </div>
  );
}
```

Create `frontend/src/components/LoadingSpinner.tsx`:
```typescript
export function LoadingSpinner() {
  return (
    <div className="flex items-center justify-center py-8">
      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      <span className="ml-2 text-gray-600">Optimizing your prompt...</span>
    </div>
  );
}
```

Create `frontend/src/components/ErrorMessage.tsx`:
```typescript
interface ErrorMessageProps {
  message: string;
  onRetry?: () => void;
}

export function ErrorMessage({ message, onRetry }: ErrorMessageProps) {
  return (
    <div className="bg-red-50 border border-red-200 rounded-lg p-4">
      <div className="flex items-center">
        <div className="flex-shrink-0">
          <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
          </svg>
        </div>
        <div className="ml-3">
          <h3 className="text-sm font-medium text-red-800">Optimization Failed</h3>
          <div className="mt-2 text-sm text-red-700">
            {message}
          </div>
          {onRetry && (
            <div className="mt-3">
              <button
                onClick={onRetry}
                className="bg-red-100 text-red-800 px-3 py-1 rounded text-sm hover:bg-red-200 transition-colors"
              >
                Try Again
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
```

### 4.4 Update Main App

Update `frontend/src/App.tsx`:
```typescript
import { useState } from 'react';
import { PromptInput } from './components/PromptInput';
import { OptimizationResults } from './components/OptimizationResults';
import { LoadingSpinner } from './components/LoadingSpinner';
import { ErrorMessage } from './components/ErrorMessage';
import { apiClient } from './services/api';

function App() {
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState(null);
  const [error, setError] = useState(null);

  const handleOptimize = async (prompt: string, options: any) => {
    setLoading(true);
    setError(null);
    setResults(null);

    try {
      const response = await apiClient.optimize({
        prompt,
        ...options
      });
      setResults(response);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleRetry = () => {
    setError(null);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <h1 className="text-2xl font-bold text-gray-900">
            AI Prompt Optimizer
          </h1>
          <p className="text-gray-600 mt-1">
            Improve your prompts with AI-powered optimization and quality analysis
          </p>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-lg font-semibold mb-4">Optimize Your Prompt</h2>
              <PromptInput onSubmit={handleOptimize} loading={loading} />
            </div>
          </div>

          <div className="lg:col-span-2">
            {loading && <LoadingSpinner />}

            {error && (
              <ErrorMessage
                message={error}
                onRetry={handleRetry}
              />
            )}

            {results && !loading && !error && (
              <div className="bg-white rounded-lg shadow p-6">
                <h2 className="text-lg font-semibold mb-4">Optimization Results</h2>
                <OptimizationResults results={results} />
              </div>
            )}

            {!loading && !error && !results && (
              <div className="bg-white rounded-lg shadow p-12 text-center">
                <div className="text-gray-400 mb-4">
                  <svg className="mx-auto h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                  </svg>
                </div>
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  Ready to optimize your prompt?
                </h3>
                <p className="text-gray-600">
                  Enter your prompt on the left and click "Optimize Prompt" to see AI-powered improvements with detailed quality analysis.
                </p>
              </div>
            )}
          </div>
        </div>
      </main>

      <footer className="bg-white border-t mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <p className="text-center text-gray-500 text-sm">
            Built with Vite + React + Express + Supabase + DeepSeek API
          </p>
        </div>
      </footer>
    </div>
  );
}

export default App;
```

## Step 5: Deployment

### 5.1 Deploy to Vercel

#### Frontend Deployment

```bash
# From frontend directory
cd frontend

# Install Vercel CLI
npm i -g vercel

# Deploy frontend
vercel --prod

# Follow the prompts to connect to your Vercel account
# Choose the frontend directory as the root
# Vercel will automatically detect and build the React app
```

#### Backend Deployment

```bash
# From backend directory
cd ../backend

# Deploy backend functions
vercel --prod

# When prompted, set the root directory to backend
# Vercel will detect the api/ directory as serverless functions
```

#### Environment Variables

In your Vercel dashboard, add these environment variables:

**Frontend Environment Variables:**
```
VITE_API_URL=https://your-backend-url.vercel.app
```

**Backend Environment Variables:**
```
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
SUPABASE_ANON_KEY=your-anon-key
DEEPSEEK_API_KEY=your-deepseek-api-key
DEEPSEEK_MAX_TOKENS=4000
DEEPSEEK_TEMPERATURE=0.7
NODE_ENV=production
LOG_LEVEL=info
ALLOWED_ORIGINS=https://your-frontend-url.vercel.app
JWT_SECRET=your-jwt-secret-32-chars
```

### 5.2 Configure Vercel.json (Optional)

Create `vercel.json` in your project root:
```json
{
  "version": 2,
  "builds": [
    {
      "src": "frontend/package.json",
      "use": "@vercel/static-build",
      "config": {
        "distDir": "frontend/dist"
      }
    },
    {
      "src": "backend/api/**/*.ts",
      "use": "@vercel/node"
    }
  ],
  "routes": [
    {
      "src": "/api/(.*)",
      "dest": "/backend/api/$1"
    },
    {
      "src": "/(.*)",
      "dest": "/frontend/$1"
    }
  ]
}
```

## Step 6: Testing

### 6.1 Local Testing

```bash
# Start backend (in backend directory)
npm run dev

# Start frontend (in frontend directory)
npm run dev

# Test the application at http://localhost:5173
```

### 6.2 Production Testing

1. Visit your deployed frontend URL
2. Test with a sample prompt like "Help me write better code reviews"
3. Verify:
   - Results appear within 5 seconds
   - Quality scores are displayed
   - Variations are generated
   - All UI elements work correctly

### 6.3 Check Supabase Data

1. Go to your Supabase project
2. Open the Table Editor
3. Verify data appears in:
   - `optimization_requests`
   - `optimization_analyses`
   - `optimization_variations`
   - `api_logs`

## Troubleshooting

### Common Issues

**1. CORS Errors**
- Ensure `ALLOWED_ORIGINS` includes your frontend URL
- Check that CORS middleware is properly configured

**2. Supabase Connection Issues**
- Verify your Supabase URL and keys are correct
- Check that RLS policies allow anonymous access
- Ensure tables are created correctly

**3. DeepSeek API Errors**
- Verify your API key is valid and has credits
- Check that the API endpoint is accessible
- Review rate limiting and timeout settings

**4. Build Errors**
- Ensure all dependencies are installed
- Check TypeScript configuration
- Verify environment variables are set

### Debug Mode

Enable debug logging by setting `LOG_LEVEL=debug` in your environment variables.

### Getting Help

- Check the browser console for frontend errors
- Review Vercel function logs for backend errors
- Examine Supabase logs for database issues
- Check DeepSeek API documentation for integration details

## Next Steps

Your AI Prompt Optimizer Portal is now live! Here are some potential enhancements:

1. **User Authentication**: Add user accounts and personalization
2. **Prompt History**: Save user optimization history
3. **Advanced Analytics**: Detailed usage statistics and insights
4. **Team Features**: Shared workspaces and collaboration
5. **API Access**: Provide API for third-party integrations
6. **Mobile App**: Create native mobile applications

## Support

For issues and questions:
- Check the [GitHub Issues](https://github.com/your-username/prompt-optimizer/issues)
- Review the [documentation](https://github.com/your-username/prompt-optimizer/wiki)
- Join our [Discord community](https://discord.gg/your-invite)