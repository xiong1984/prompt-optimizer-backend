import { createClient } from '@supabase/supabase-js';
import { config } from './config.js';

const supabaseUrl = config.SUPABASE_URL;
const supabaseServiceKey = config.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
  throw new Error('Missing Supabase configuration. Please check SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY environment variables.');
}

// Create Supabase client with service role key for backend operations
export const supabase = createClient(supabaseUrl, supabaseServiceKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false
  },
  db: {
    schema: 'public'
  }
});

// Database connection helper
export async function checkDatabaseConnection() {
  try {
    const { data, error } = await supabase
      .from('optimization_requests')
      .select('count')
      .limit(1);

    if (error) {
      throw error;
    }

    return { connected: true, error: null };
  } catch (error) {
    return {
      connected: false,
      error: error instanceof Error ? error.message : 'Unknown database error'
    };
  }
}

// Table types
export interface OptimizationRequest {
  id: string;
  original_prompt: string;
  optimized_prompt: string;
  domain: string;
  optimization_level: string;
  status: string;
  error_message?: string;
  processing_time_ms?: number;
  improvement_score?: number;
  techniques_used?: any;
  created_at: string;
  updated_at: string;
}

export interface OptimizationAnalysis {
  id: string;
  request_id: string;
  overall_score: number;
  clarity_score: number;
  specificity_score: number;
  context_score: number;
  actionability_score: number;
  format_score: number;
  strengths: any;
  weaknesses: any;
  suggestions: any;
  created_at: string;
}

export interface OptimizationVariation {
  id: string;
  request_id: string;
  variation_type: string;
  variation_text: string;
  pattern_used?: string;
  created_at: string;
}

export interface ApiLog {
  id: string;
  endpoint: string;
  method: string;
  status_code: number;
  response_time_ms: number;
  request_size_bytes?: number;
  response_size_bytes?: number;
  user_agent?: string;
  ip_address?: string;
  error_message?: string;
  created_at: string;
}