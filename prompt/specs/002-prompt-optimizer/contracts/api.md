# API Contract: AI Prompt Optimizer Portal

**Version**: 1.0.0
**Date**: 2025-01-29
**Base URL**: `https://your-domain.vercel.app`

## Overview

RESTful API for prompt optimization with quality analysis and domain-specific enhancement. All endpoints are publicly accessible with no authentication required (constitutional requirement).

## Authentication

No authentication required for MVP. All endpoints are publicly accessible.

## Rate Limiting

- **Global**: 100 requests per 15 minutes per IP
- **Optimize endpoint**: 20 requests per 15 minutes per IP

## Common Headers

```
Content-Type: application/json
User-Agent: [client user agent]
X-Forwarded-For: [client IP]
```

## Common Response Format

### Success Response
```json
{
  "success": true,
  "data": {},
  "timestamp": "2025-01-29T10:30:00.000Z",
  "requestId": "uuid-string"
}
```

### Error Response
```json
{
  "success": false,
  "error": {
    "code": "ERROR_CODE",
    "message": "Human readable error message",
    "details": {}
  },
  "timestamp": "2025-01-29T10:30:00.000Z",
  "requestId": "uuid-string"
}
```

## Endpoints

### 1. Health Check

#### `GET /api/health`

Check API health and status.

**Response:**
```json
{
  "success": true,
  "data": {
    "status": "healthy",
    "version": "1.0.0",
    "timestamp": "2025-01-29T10:30:00.000Z",
    "services": {
      "supabase": "connected",
      "deepseek": "available"
    }
  },
  "timestamp": "2025-01-29T10:30:00.000Z",
  "requestId": "uuid-string"
}
```

**Error Codes:**
- `SERVICE_UNAVAILABLE`: One or more services are down
- `DEGRADED_SERVICE`: Services are responding slowly

### 2. Optimize Prompt

#### `POST /api/optimize`

Optimize a prompt using AI analysis and domain-specific enhancement.

**Request Body:**
```json
{
  "prompt": "Help me write better code reviews",
  "optimizationLevel": "standard", // optional: basic, standard, advanced, expert
  "domain": "technology", // optional: auto-detected if not provided
  "context": { // optional additional context
    "expertise": "intermediate",
    "goals": ["improve code quality", "team collaboration"]
  }
}
```

**Request Validation:**
- `prompt`: Required, string, 10-4000 characters
- `optimizationLevel`: Optional, enum, defaults to "standard"
- `domain`: Optional, enum, auto-detected if not provided
- `context`: Optional, object, additional user context

**Response:**
```json
{
  "success": true,
  "data": {
    "originalPrompt": "Help me write better code reviews",
    "optimizedPrompt": "You are a senior software engineer with expertise in code quality and team collaboration. Your task is to provide guidance on writing effective code reviews that improve code quality and foster positive team dynamics. Focus on specific, actionable feedback that helps developers grow while maintaining constructive communication patterns.",
    "analysis": {
      "originalScore": 0.35,
      "optimizedScore": 0.82,
      "improvement": 0.47,
      "scores": {
        "clarity": 0.80,
        "specificity": 0.75,
        "context": 0.85,
        "actionability": 0.90,
        "format": 0.80
      },
      "strengths": [
        "Clear intent expressed",
        "Action-oriented request"
      ],
      "weaknesses": [
        "Lacks specific criteria",
        "Missing context about code review scope",
        "No format specifications"
      ],
      "suggestions": [
        "Add specific review criteria and standards",
        "Include context about team and project",
        "Specify desired output format"
      ]
    },
    "variations": [
      {
        "type": "role_based",
        "text": "As a technical lead responsible for code quality standards, provide guidance on establishing effective code review practices that balance thoroughness with team velocity.",
        "pattern": "Role-based enhancement with leadership context"
      },
      {
        "type": "constraint_aware",
        "text": "Please provide specific guidelines for conducting code reviews that are comprehensive yet time-efficient, focusing on critical issues while maintaining team morale.",
        "pattern": "Constraint-aware optimization with time management focus"
      }
    ],
    "metadata": {
      "domain": "technology",
      "optimizationLevel": "standard",
      "techniquesUsed": [
        "add_role_context",
        "provide_background",
        "specify_format",
        "add_constraints"
      ],
      "processingTimeMs": 2340
    }
  },
  "timestamp": "2025-01-29T10:30:00.000Z",
  "requestId": "uuid-string"
}
```

**Error Codes:**
- `INVALID_REQUEST`: Request body validation failed
- `PROMPT_TOO_SHORT`: Prompt must be at least 10 characters
- `PROMPT_TOO_LONG`: Prompt exceeds 4000 characters
- `RATE_LIMIT_EXCEEDED`: Too many requests from this IP
- `AI_SERVICE_UNAVAILABLE`: DeepSeek API is temporarily unavailable
- `OPTIMIZATION_FAILED`: AI processing failed
- `DATABASE_ERROR`: Failed to save optimization results

### 3. Get Optimization Details

#### `GET /api/optimizations/{id}`

Retrieve details of a previous optimization request.

**Path Parameters:**
- `id`: UUID of the optimization request

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "uuid-string",
    "originalPrompt": "Help me write better code reviews",
    "optimizedPrompt": "...",
    "status": "completed",
    "domain": "technology",
    "optimizationLevel": "standard",
    "analysis": { /* same as optimize response */ },
    "variations": [ /* same as optimize response */ ],
    "createdAt": "2025-01-29T10:30:00.000Z",
    "processingTimeMs": 2340
  },
  "timestamp": "2025-01-29T10:30:00.000Z",
  "requestId": "uuid-string"
}
```

**Error Codes:**
- `OPTIMIZATION_NOT_FOUND`: Optimization request not found
- `INVALID_OPTIMIZATION_ID`: Invalid UUID format

### 4. Get Usage Statistics

#### `GET /api/stats`

Get aggregated usage statistics (public analytics).

**Query Parameters:**
- `period`: Optional, enum: `day`, `week`, `month`, defaults to `day`
- `domain`: Optional, filter by specific domain

**Response:**
```json
{
  "success": true,
  "data": {
    "period": "day",
    "totalRequests": 1250,
    "successfulRequests": 1187,
    "failedRequests": 63,
    "successRate": 0.9496,
    "averageProcessingTimeMs": 2840,
    "averageImprovementScore": 0.68,
    "popularDomains": [
      {
        "domain": "technology",
        "count": 450,
        "percentage": 36.0
      },
      {
        "domain": "business",
        "count": 320,
        "percentage": 25.6
      },
      {
        "domain": "education",
        "count": 280,
        "percentage": 22.4
      }
    ],
    "optimizationLevels": [
      {
        "level": "basic",
        "count": 300,
        "percentage": 24.0
      },
      {
        "level": "standard",
        "count": 625,
        "percentage": 50.0
      },
      {
        "level": "advanced",
        "count": 250,
        "percentage": 20.0
      },
      {
        "level": "expert",
        "count": 75,
        "percentage": 6.0
      }
    ]
  },
  "timestamp": "2025-01-29T10:30:00.000Z",
  "requestId": "uuid-string"
}
```

### 5. Get Supported Features

#### `GET /api/features`

Get information about supported optimization features and domains.

**Response:**
```json
{
  "success": true,
  "data": {
    "optimizationLevels": [
      {
        "level": "basic",
        "description": "Add specificity and clarify verbs",
        "improvementFactor": 1.2,
        "techniques": ["add_specificity", "clarify_verbs", "add_examples"]
      },
      {
        "level": "standard",
        "description": "Add role context and provide background",
        "improvementFactor": 1.5,
        "techniques": ["add_role", "provide_context", "specify_format", "add_constraints"]
      },
      {
        "level": "advanced",
        "description": "Complete structure with examples and evaluation",
        "improvementFactor": 2.0,
        "techniques": ["complete_structure", "add_examples", "specify_evaluation", "optimize_for_domain"]
      },
      {
        "level": "expert",
        "description": "Personalized approach with advanced patterns",
        "improvementFactor": 2.5,
        "techniques": ["personalized_approach", "advanced_patterns", "domain_optimization", "context_enrichment"]
      }
    ],
    "supportedDomains": [
      {
        "domain": "technology",
        "description": "Software development and technical topics",
        "focus": ["technical_accuracy", "best_practices", "performance"]
      },
      {
        "domain": "business",
        "description": "Business strategy and management",
        "focus": ["clarity", "impact", "actionability", "roi"]
      },
      {
        "domain": "education",
        "description": "Learning and teaching contexts",
        "focus": ["learning_outcomes", "engagement", "retention"]
      },
      {
        "domain": "creative",
        "description": "Creative writing and artistic projects",
        "focus": ["creativity", "originality", "emotional_impact"]
      },
      {
        "domain": "research",
        "description": "Academic research and analysis",
        "focus": ["accuracy", "methodology", "evidence_based_conclusions"]
      }
    ],
    "qualityDimensions": [
      {
        "dimension": "clarity",
        "description": "Language precision and understandability",
        "weight": 0.2
      },
      {
        "dimension": "specificity",
        "description": "Detail level and concrete information",
        "weight": 0.2
      },
      {
        "dimension": "context",
        "description": "Background information adequacy",
        "weight": 0.2
      },
      {
        "dimension": "actionability",
        "description": "Clear instructions and deliverables",
        "weight": 0.2
      },
      {
        "dimension": "format",
        "description": "Structure and output specifications",
        "weight": 0.2
      }
    ]
  },
  "timestamp": "2025-01-29T10:30:00.000Z",
  "requestId": "uuid-string"
}
```

## Error Handling

### HTTP Status Codes

- `200 OK`: Successful request
- `201 Created`: Resource created successfully
- `400 Bad Request`: Invalid request parameters
- `401 Unauthorized`: Authentication required (future feature)
- `403 Forbidden`: Access denied
- `404 Not Found`: Resource not found
- `429 Too Many Requests`: Rate limit exceeded
- `500 Internal Server Error`: Server error
- `502 Bad Gateway`: External service error
- `503 Service Unavailable`: Service temporarily unavailable

### Error Response Structure

```json
{
  "success": false,
  "error": {
    "code": "ERROR_CODE",
    "message": "Human readable error message",
    "details": {
      "field": "specific error details",
      "constraint": "validation constraint violated"
    }
  },
  "timestamp": "2025-01-29T10:30:00.000Z",
  "requestId": "uuid-string"
}
```

### Common Error Codes

- `INVALID_REQUEST`: Generic request validation error
- `MISSING_REQUIRED_FIELD`: Required field is missing
- `INVALID_FIELD_VALUE`: Field value is invalid
- `FIELD_TOO_LONG`: Field exceeds maximum length
- `FIELD_TOO_SHORT`: Field below minimum length
- `RATE_LIMIT_EXCEEDED`: Too many requests
- `SERVICE_UNAVAILABLE`: External service unavailable
- `INTERNAL_ERROR`: Unexpected server error

## Response Headers

```
X-Request-ID: uuid-string
X-Rate-Limit-Remaining: number-of-requests-left
X-Rate-Limit-Reset: unix-timestamp
Cache-Control: no-cache (for dynamic endpoints)
Cache-Control: max-age=300 (for static endpoints)
```

## SDK Integration Examples

### JavaScript/TypeScript

```typescript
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

class PromptOptimizerClient {
  constructor(private baseUrl: string) {}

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
      throw new Error(error.error.message);
    }

    const result = await response.json();
    return result.data;
  }
}
```

### Python

```python
import requests
from typing import Optional, List, Dict, Any
from dataclasses import dataclass

@dataclass
class OptimizeRequest:
    prompt: str
    optimization_level: Optional[str] = "standard"
    domain: Optional[str] = None
    context: Optional[Dict[str, Any]] = None

class PromptOptimizerClient:
    def __init__(self, base_url: str):
        self.base_url = base_url
        self.session = requests.Session()

    def optimize(self, request: OptimizeRequest) -> Dict[str, Any]:
        response = self.session.post(
            f"{self.base_url}/api/optimize",
            json=request.__dict__,
            headers={"Content-Type": "application/json"}
        )
        response.raise_for_status()
        return response.json()["data"]
```

## Testing

### Test Scenarios

1. **Happy Path**: Valid prompt optimization request
2. **Validation**: Invalid prompts, missing fields, excessive length
3. **Rate Limiting**: Multiple rapid requests
4. **Error Handling**: Service unavailable, AI failures
5. **Performance**: Response time under 5 seconds
6. **Concurrent**: Multiple simultaneous requests

### Mock Responses

For development and testing, use these mock responses:

**Successful Optimization:**
```json
{
  "success": true,
  "data": {
    "originalPrompt": "test prompt",
    "optimizedPrompt": "optimized test prompt",
    "analysis": {
      "originalScore": 0.5,
      "optimizedScore": 0.8,
      "improvement": 0.3
    }
  }
}
```

**Error Response:**
```json
{
  "success": false,
  "error": {
    "code": "RATE_LIMIT_EXCEEDED",
    "message": "Too many requests. Please try again later."
  }
}
```

## Versioning

API versioning follows semantic versioning. Breaking changes will increment the major version number and be deployed at a new URL path (e.g., `/v2/api/optimize`).

Current version: `v1.0.0`

Changelog:
- `v1.0.0`: Initial release with core optimization functionality