import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

// Environment validation
const requiredEnvVars = [
  'SUPABASE_URL',
  'SUPABASE_SERVICE_ROLE_KEY',
  'DEEPSEEK_API_KEY'
];

for (const envVar of requiredEnvVars) {
  if (!process.env[envVar]) {
    throw new Error(`Missing required environment variable: ${envVar}`);
  }
}

// Configuration object with defaults and validation
export const config = {
  // Environment
  NODE_ENV: process.env.NODE_ENV || 'development',

  // Server
  PORT: parseInt(process.env.PORT || '3000'),

  // Supabase
  SUPABASE_URL: process.env.SUPABASE_URL!,
  SUPABASE_SERVICE_ROLE_KEY: process.env.SUPABASE_SERVICE_ROLE_KEY!,
  SUPABASE_ANON_KEY: process.env.SUPABASE_ANON_KEY!,

  // DeepSeek API
  DEEPSEEK_API_KEY: process.env.DEEPSEEK_API_KEY!,
  DEEPSEEK_MAX_TOKENS: parseInt(process.env.DEEPSEEK_MAX_TOKENS || '4000'),
  DEEPSEEK_TEMPERATURE: parseFloat(process.env.DEEPSEEK_TEMPERATURE || '0.7'),
  DEEPSEEK_MODEL: process.env.DEEPSEEK_MODEL || 'deepseek-chat',

  // Application
  LOG_LEVEL: process.env.LOG_LEVEL || 'info',
  ALLOWED_ORIGINS: process.env.ALLOWED_ORIGINS || 'http://localhost:5173',

  // Security
  JWT_SECRET: process.env.JWT_SECRET || 'default-secret-change-in-production',

  // Rate limiting
  RATE_LIMIT_WINDOW_MS: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '900000'), // 15 minutes
  RATE_LIMIT_MAX_REQUESTS: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS || '100'),

  // Optimization
  DEFAULT_OPTIMIZATION_LEVEL: process.env.DEFAULT_OPTIMIZATION_LEVEL || 'standard',
  DEFAULT_DOMAIN: process.env.DEFAULT_DOMAIN || 'general',

  // Timeouts
  REQUEST_TIMEOUT_MS: parseInt(process.env.REQUEST_TIMEOUT_MS || '30000'),
  AI_SERVICE_TIMEOUT_MS: parseInt(process.env.AI_SERVICE_TIMEOUT_MS || '30000'),

  // File size limits
  MAX_PROMPT_LENGTH: parseInt(process.env.MAX_PROMPT_LENGTH || '10000'),

  // Database
  DB_CONNECTION_TIMEOUT_MS: parseInt(process.env.DB_CONNECTION_TIMEOUT_MS || '10000'),
  DB_QUERY_TIMEOUT_MS: parseInt(process.env.DB_QUERY_TIMEOUT_MS || '30000'),

  // Features
  ENABLE_ANALYTICS: process.env.ENABLE_ANALYTICS === 'true',
  ENABLE_VARIATIONS: process.env.ENABLE_VARIATIONS !== 'false', // Default true
  ENABLE_ANALYSIS: process.env.ENABLE_ANALYSIS !== 'false', // Default true

  // Caching
  ENABLE_CACHE: process.env.ENABLE_CACHE === 'true',
  CACHE_TTL_SECONDS: parseInt(process.env.CACHE_TTL_SECONDS || '3600'), // 1 hour

  // Development/Testing
  MOCK_AI_RESPONSES: process.env.MOCK_AI_RESPONSES === 'true',
  SKIP_RATE_LIMITING: process.env.SKIP_RATE_LIMITING === 'true' && process.env.NODE_ENV === 'development'
};

// Validation helpers
export function validateConfig() {
  const errors: string[] = [];

  // Validate URLs
  try {
    new URL(config.SUPABASE_URL);
  } catch {
    errors.push('Invalid SUPABASE_URL format');
  }

  // Validate numeric values
  if (config.DEEPSEEK_MAX_TOKENS < 1 || config.DEEPSEEK_MAX_TOKENS > 8000) {
    errors.push('DEEPSEEK_MAX_TOKENS must be between 1 and 8000');
  }

  if (config.DEEPSEEK_TEMPERATURE < 0 || config.DEEPSEEK_TEMPERATURE > 2) {
    errors.push('DEEPSEEK_TEMPERATURE must be between 0 and 2');
  }

  if (config.PORT < 1 || config.PORT > 65535) {
    errors.push('PORT must be between 1 and 65535');
  }

  // Validate secrets
  if (config.JWT_SECRET.length < 32) {
    errors.push('JWT_SECRET must be at least 32 characters long');
  }

  // Validate optimization level
  const validLevels = ['basic', 'standard', 'advanced', 'expert'];
  if (!validLevels.includes(config.DEFAULT_OPTIMIZATION_LEVEL)) {
    errors.push(`DEFAULT_OPTIMIZATION_LEVEL must be one of: ${validLevels.join(', ')}`);
  }

  // Validate domain
  const validDomains = ['technology', 'business', 'education', 'creative', 'research', 'general'];
  if (!validDomains.includes(config.DEFAULT_DOMAIN)) {
    errors.push(`DEFAULT_DOMAIN must be one of: ${validDomains.join(', ')}`);
  }

  // Validate log level
  const validLogLevels = ['fatal', 'error', 'warn', 'info', 'debug', 'trace'];
  if (!validLogLevels.includes(config.LOG_LEVEL)) {
    errors.push(`LOG_LEVEL must be one of: ${validLogLevels.join(', ')}`);
  }

  if (errors.length > 0) {
    throw new Error(`Configuration validation failed:\n${errors.join('\n')}`);
  }
}

// Runtime configuration checks
export function isDevelopment(): boolean {
  return config.NODE_ENV === 'development';
}

export function isProduction(): boolean {
  return config.NODE_ENV === 'production';
}

export function isTest(): boolean {
  return config.NODE_ENV === 'test';
}

// Database configuration export
export const databaseConfig = {
  url: config.SUPABASE_URL,
  schema: 'public',
  auth: {
    persistSession: false,
    autoRefreshToken: false
  },
  db: {
    schema: 'public'
  }
};

// Export configuration types
export type Config = typeof config;

// Validate configuration on import
validateConfig();