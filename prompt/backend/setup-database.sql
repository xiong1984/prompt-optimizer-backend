-- Create optimization requests table
CREATE TABLE IF NOT EXISTS optimization_requests (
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
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),

    -- Constraints
    CONSTRAINT valid_status CHECK (status IN ('processing', 'completed', 'failed')),
    CONSTRAINT valid_domain CHECK (domain IN ('technology', 'business', 'education', 'creative', 'research', 'general')),
    CONSTRAINT valid_optimization_level CHECK (optimization_level IN ('basic', 'standard', 'advanced', 'expert'))
);

-- Create optimization analyses table
CREATE TABLE IF NOT EXISTS optimization_analyses (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    request_id UUID NOT NULL,
    overall_score DECIMAL(3,2) NOT NULL,
    clarity_score DECIMAL(3,2) NOT NULL,
    specificity_score DECIMAL(3,2) NOT NULL,
    context_score DECIMAL(3,2) NOT NULL,
    actionability_score DECIMAL(3,2) NOT NULL,
    format_score DECIMAL(3,2) NOT NULL,
    strengths JSONB NOT NULL,
    weaknesses JSONB NOT NULL,
    suggestions JSONB NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),

    -- Constraints
    CONSTRAINT valid_scores CHECK (
        overall_score >= 0 AND overall_score <= 1 AND
        clarity_score >= 0 AND clarity_score <= 1 AND
        specificity_score >= 0 AND specificity_score <= 1 AND
        context_score >= 0 AND context_score <= 1 AND
        actionability_score >= 0 AND actionability_score <= 1 AND
        format_score >= 0 AND format_score <= 1
    )
);

-- Create optimization variations table
CREATE TABLE IF NOT EXISTS optimization_variations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    request_id UUID NOT NULL,
    variation_type VARCHAR(50) NOT NULL,
    variation_text TEXT NOT NULL,
    pattern_used VARCHAR(100),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT DEFAULT,

    -- Constraints
    CONSTRAINT valid_variation_type CHECK (variation_type IN ('role_based', 'objective_focused', 'constraint_aware', 'context_enriched', 'alternative'))
);

-- Create API logs table
CREATE TABLE IF NOT EXISTS api_logs (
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
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),

    -- Constraints
    CONSTRAINT valid_method CHECK (method IN ('GET', 'POST', 'PUT', 'DELETE', 'PATCH')),
    CONSTRAINT valid_status CHECK (status_code >= 100 AND status_code < 600)
);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_optimization_requests_created_at ON optimization_requests(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_optimization_analyses_request_id ON optimization_analyses(request_id);
CREATE IF NOT EXISTS idx_optimization_variations_request_id ON optimization_variations(request_id);
CREATE INDEX IF NOT EXISTS idx_api_logs_created_at ON api_logs(created_at DESC);

-- Enable Row Level Security
ALTER TABLE optimization_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE optimization_analyses ENABLE ROW LEVEL SECURITY;
ALTER TABLE optimization_variations ENABLE ROW LEVEL SECURITY;

-- Create policies for public access
DROP POLICY IF EXISTS "Enable insert for all users" ON optimization_requests;
CREATE POLICY "Enable insert for all users" ON optimization_requests FOR INSERT WITH CHECK (true);

DROP POLICY IF EXISTS "Enable read for all users" ON optimization_requests;
CREATE POLICY "Enable read for all users" ON optimization_requests FOR SELECT USING (true);

DROP POLICY IF EXISTS "Enable insert for all users" ON optimization_analyses;
CREATE POLICY "Enable insert for all users" ON optimization_analyses FOR INSERT WITH CHECK (true);

DROP POLICY IF EXISTS "Enable read for all users" ON optimization_analyses;
CREATE POLICY "Enable read for all users" ON optimization_analyses FOR SELECT USING (true);

DROP POLICY IF EXISTS "Enable insert for all users" ON optimization_variations;
CREATE POLICY "Enable insert for all users" ON optimization_variations FOR INSERT WITH CHECK (true);

DROP POLICY IF EXISTS "Enable read for all users" ON optimization_variations;
CREATE POLICY "Enable read for all users" ON optimization_variations FOR SELECT USING (true);