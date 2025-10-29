# Data Model: AI Prompt Optimizer Portal

**Date**: 2025-01-29
**Status**: Phase 1 Output
**Database**: Supabase PostgreSQL

## Entity Relationship Diagram

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│  optimization_  │    │  optimization_  │    │  optimization_  │
│    requests     │    │    analyses     │    │   variations    │
└─────────────────┘    └─────────────────┘    └─────────────────┘
         │                       │                       │
         └───────────────────────┼───────────────────────┘
                                 │
         ┌─────────────────┐    │    ┌─────────────────┐
         │  api_logs       │    │    │  system_logs    │
         └─────────────────┘    │    └─────────────────┘
                                 │
                    ┌─────────────────┐
                    │  usage_stats    │
                    └─────────────────┘
```

## Core Entities

### 1. optimization_requests

Stores all prompt optimization requests with their results and metadata.

```sql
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
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),

    -- Indexes for performance
    CONSTRAINT valid_status CHECK (status IN ('processing', 'completed', 'failed')),
    CONSTRAINT valid_domain CHECK (domain IN ('technology', 'business', 'education', 'creative', 'research', 'general')),
    CONSTRAINT valid_optimization_level CHECK (optimization_level IN ('basic', 'standard', 'advanced', 'expert'))
);

-- Indexes
CREATE INDEX idx_optimization_requests_created_at ON optimization_requests(created_at DESC);
CREATE INDEX idx_optimization_requests_domain ON optimization_requests(domain);
CREATE INDEX idx_optimization_requests_status ON optimization_requests(status);
```

**Fields Description:**
- `id`: Unique identifier for each optimization request
- `original_prompt`: The user's original prompt text
- `optimized_prompt`: AI-generated optimized version
- `domain`: Detected domain (technology, business, education, creative, research, general)
- `optimization_level`: Applied optimization level (basic, standard, advanced, expert)
- `status`: Current processing status
- `error_message`: Error details if optimization failed
- `processing_time_ms`: Total processing time in milliseconds
- `improvement_score`: Calculated quality improvement (0.00-2.50)
- `techniques_used`: JSON array of applied optimization techniques
- `created_at`: Request timestamp
- `updated_at`: Last modification timestamp

### 2. optimization_analyses

Stores detailed quality analysis for each optimization request.

```sql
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

-- Index
CREATE INDEX idx_optimization_analyses_request_id ON optimization_analyses(request_id);
```

**Fields Description:**
- `id`: Unique identifier for analysis
- `request_id`: Reference to optimization request
- `overall_score`: Combined quality score (0.00-1.00)
- `clarity_score`: Language clarity score (0.00-1.00)
- `specificity_score`: Detail and specificity score (0.00-1.00)
- `context_score`: Background information score (0.00-1.00)
- `actionability_score`: Clear instructions score (0.00-1.00)
- `format_score`: Structure and formatting score (0.00-1.00)
- `strengths`: JSON array of identified strengths
- `weaknesses`: JSON array of identified weaknesses
- `suggestions`: JSON array of improvement suggestions
- `created_at`: Analysis timestamp

### 3. optimization_variations

Stores alternative prompt variations generated for each request.

```sql
CREATE TABLE optimization_variations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    request_id UUID NOT NULL REFERENCES optimization_requests(id) ON DELETE CASCADE,
    variation_type VARCHAR(50) NOT NULL,
    variation_text TEXT NOT NULL,
    pattern_used VARCHAR(100),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),

    -- Constraints
    CONSTRAINT valid_variation_type CHECK (variation_type IN ('role_based', 'objective_focused', 'constraint_aware', 'context_enriched', 'alternative'))
);

-- Index
CREATE INDEX idx_optimization_variations_request_id ON optimization_variations(request_id);
```

**Fields Description:**
- `id`: Unique identifier for variation
- `request_id`: Reference to optimization request
- `variation_type`: Type of variation (role_based, objective_focused, etc.)
- `variation_text`: Alternative prompt text
- `pattern_used`: Optimization pattern that generated this variation
- `created_at`: Variation creation timestamp

## Supporting Entities

### 4. api_logs

System-level API call logging for monitoring and analytics.

```sql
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
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),

    -- Constraints
    CONSTRAINT valid_method CHECK (method IN ('GET', 'POST', 'PUT', 'DELETE', 'PATCH')),
    CONSTRAINT valid_status CHECK (status_code >= 100 AND status_code < 600)
);

-- Indexes for performance
CREATE INDEX idx_api_logs_created_at ON api_logs(created_at DESC);
CREATE INDEX idx_api_logs_endpoint ON api_logs(endpoint);
CREATE INDEX idx_api_logs_status_code ON api_logs(status_code);
```

### 5. system_logs

Application-level logging for debugging and monitoring.

```sql
CREATE TABLE system_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    level VARCHAR(10) NOT NULL,
    message TEXT NOT NULL,
    component VARCHAR(100),
    request_id UUID REFERENCES optimization_requests(id),
    metadata JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),

    -- Constraints
    CONSTRAINT valid_level CHECK (level IN ('debug', 'info', 'warn', 'error', 'fatal'))
);

-- Indexes
CREATE INDEX idx_system_logs_created_at ON system_logs(created_at DESC);
CREATE INDEX idx_system_logs_level ON system_logs(level);
CREATE INDEX idx_system_logs_component ON system_logs(component);
```

### 6. usage_stats

Aggregated usage statistics for analytics and reporting.

```sql
CREATE TABLE usage_stats (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    date DATE NOT NULL,
    total_requests INTEGER NOT NULL DEFAULT 0,
    successful_requests INTEGER NOT NULL DEFAULT 0,
    failed_requests INTEGER NOT NULL DEFAULT 0,
    avg_processing_time_ms DECIMAL(8,2),
    avg_improvement_score DECIMAL(3,2),
    popular_domains JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),

    -- Constraints
    CONSTRAINT unique_date UNIQUE (date)
);

-- Index
CREATE INDEX idx_usage_stats_date ON usage_stats(date DESC);
```

## Data Validation Rules

### Input Validation

**Original Prompt:**
- Maximum length: 4000 characters
- Minimum length: 10 characters
- Must contain at least one alphabetic character
- No HTML tags or malicious content

**Optimization Level:**
- Must be one of: basic, standard, advanced, expert
- Default: standard if not specified

**Domain Detection:**
- Auto-detected from prompt content
- Manual override available
- Default: general if unclear

### Output Validation

**Optimized Prompt:**
- Must be different from original prompt
- Maximum length: 8000 characters
- Must maintain original intent
- Should include specific improvements

**Quality Scores:**
- All scores must be between 0.00 and 1.00
- Overall score should be average of all dimensions
- Improvement score must be calculated correctly

## Data Flow

### Optimization Request Flow

```
1. User submits prompt → optimization_requests (status: processing)
2. System analyzes prompt → optimization_analyses
3. DeepSeek API processing → optimized_prompt generated
4. Quality calculation → scores and metrics
5. Variations generation → optimization_variations
6. Completion → optimization_requests (status: completed)
7. Logging → api_logs + system_logs
```

### Analytics Flow

```
1. Hourly aggregation → usage_stats updates
2. Daily summary reports → popular_domains tracking
3. Performance monitoring → response_time averages
4. Error tracking → failure_rate calculations
```

## Performance Considerations

### Indexing Strategy

- **Time-based queries**: Index on created_at for all tables
- **Status filtering**: Index on status fields for active requests
- **Domain analysis**: Index on domain for categorization
- **Request correlation**: Index on request_id for related data

### Data Retention

- **optimization_requests**: 90 days (configurable)
- **api_logs**: 30 days (configurable)
- **system_logs**: 7 days (configurable)
- **usage_stats**: Permanent (aggregated data)

### Privacy Considerations

- No personal identifiable information stored
- IP addresses hashed for analytics
- User agent strings truncated for privacy
- All text content anonymized in logs

## Migration Strategy

### Initial Setup

```sql
-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create all tables in correct order
-- (See SQL definitions above)

-- Set up Row Level Security (RLS)
ALTER TABLE optimization_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE optimization_analyses ENABLE ROW LEVEL SECURITY;
ALTER TABLE optimization_variations ENABLE ROW LEVEL SECURITY;

-- Create policies for anonymous access
CREATE POLICY "Allow anonymous insert" ON optimization_requests
    FOR INSERT WITH CHECK (true);

CREATE POLICY "Allow anonymous read own" ON optimization_requests
    FOR SELECT USING (true);

-- Similar policies for other tables
```

### Future Enhancements

- **User system**: Add user_id foreign key when authentication is implemented
- **Prompt templates**: Add template_id for template-based optimizations
- **A/B testing**: Add experiment_id for testing different optimization strategies
- **Feedback system**: Add user_rating and feedback fields for continuous improvement