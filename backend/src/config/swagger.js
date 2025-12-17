import swaggerJSDoc from 'swagger-jsdoc';

const swaggerDefinition = {
  openapi: '3.0.0',
  info: {
    title: 'Digital Hourglass API',
    version: '1.0.0',
    description: `
# Digital Hourglass API

Stay present. Measure focus.

## Overview
A minimalist, experience-focused digital hourglass where users *feel* time instead of measuring it.  
Success = stay present until the sand runs out.  
Failure = instant reset on any distraction.

## Authentication
- Competitive Mode requires JWT authentication
- Email verification is required for leaderboard access
- Tokens are passed in the Authorization header: \`Bearer <token>\`

## Modes
1. **Casual** - Simple start → sand drains → stay until end.
2. **Challenge** - User sets a time goal with UI effects.
3. **Competitive** - Requires verified account, tracks highest session times on leaderboard.

## Global Rules
**Starting:** Click "Start" → hourglass drains (visual + hidden timer).

**Failure Conditions** (triggers instant reset with no warning):
- Page refresh
- Tab switch / window blur
- Back navigation
- Page/browser close
- Device sleep

**Success:** Timer hits zero → final screen: "You stayed."
    `,
    contact: {
      name: 'API Support',
      email: 'support@digitalhourglass.com'
    },
    license: {
      name: 'MIT',
      url: 'https://opensource.org/licenses/MIT'
    }
  },
  servers: [
    {
      url: 'http://localhost:5000/api',
      description: 'Development server'
    },
    {
      url: 'https://api.digitalhourglass.com/api',
      description: 'Production server'
    }
  ],
  tags: [
    {
      name: 'Authentication',
      description: 'User registration, login, and verification'
    },
    {
      name: 'Sessions',
      description: 'Record and manage hourglass sessions'
    },
    {
      name: 'Leaderboard',
      description: 'Global rankings based on highest session times'
    },
    {
      name: 'Health',
      description: 'API health and status checks'
    }
  ],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        description: 'JWT token obtained after login/verification'
      }
    },
  schemas: {
    Error: {
      type: 'object',
      properties: {
        error: {
          type: 'string',
          description: 'Error message'
        }
      }
    },
    SuccessResponse: {
      type: 'object',
      properties: {
        success: {
          type: 'boolean',
          example: true
        },
        message: {
          type: 'string',
          description: 'Success message'
        }
      }
    },
    User: {
      type: 'object',
      properties: {
        id: {
          type: 'string',
          format: 'uuid',
          example: 'e980020a-347d-4e68-8d5a-909d684b217b'
        },
        username: {
          type: 'string',
          example: 'hourglass_user'
        },
        email: {
          type: 'string',
          format: 'email',
          example: 'user@example.com'
        },
        email_verified: {
          type: 'boolean',
          example: true
        }
      }
    },
    UserProfile: {
      allOf: [
        { $ref: '#/components/schemas/User' },
        {
          type: 'object',
          properties: {
            highest_session_seconds: {
              type: 'integer',
              example: 600,
              description: 'User\'s highest session time in seconds'
            },
            highest_session_id: {
              type: 'string',
              format: 'uuid',
              nullable: true,
              example: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890'
            },
            rank: {
              type: 'integer',
              nullable: true,
              example: 42,
              description: 'Global rank based on highest session time'
            },
            in_top_100: {
              type: 'boolean',
              example: true,
              description: 'Whether user is in top 100 leaderboard'
            }
          }
        }
      ]
    },
        Session: {
      type: 'object',
      properties: {
        id: {
          type: 'string',
          format: 'uuid',
          example: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890'
        },
        user_id: {
          type: 'string',
          format: 'uuid',
          example: 'e980020a-347d-4e68-8d5a-909d684b217b'
        },
        duration_seconds: {
          type: 'integer',
          example: 600,
          description: 'Duration of session in seconds'
        },
        mode: {
          type: 'string',
          enum: ['competitive', 'casual', 'challenge'],
          example: 'competitive'
        },
        completed_at: {
          type: 'string',
          format: 'date-time',
          example: '2024-12-18T10:30:00Z'
        },
        created_at: {
          type: 'string',
          format: 'date-time',
          example: '2024-12-18T10:30:00Z'
        }
      }
    },
    SessionRecord: {
      type: 'object',
      properties: {
        success: {
          type: 'boolean',
          example: true
        },
        message: {
          type: 'string',
          example: 'Session recorded successfully'
        },
        session: {
          $ref: '#/components/schemas/Session'
        },
        user_stats: {
          type: 'object',
          properties: {
            highest_session_seconds: {
              type: 'integer',
              example: 600
            },
            rank: {
              type: 'integer',
              example: 42
            },
            in_top_100: {
              type: 'boolean',
              example: true
            }
          }
        }
      }
    },
    SessionHistory: {
      type: 'object',
      properties: {
        success: {
          type: 'boolean',
          example: true
        },
        sessions: {
          type: 'array',
          items: {
            $ref: '#/components/schemas/Session'
          }
        },
        pagination: {
          type: 'object',
          properties: {
            total: {
              type: 'integer',
              example: 15
            },
            limit: {
              type: 'integer',
              example: 20
            },
            offset: {
              type: 'integer',
              example: 0
            }
          }
        }
      }
    },
        LeaderboardEntry: {
      type: 'object',
      properties: {
        rank: {
          type: 'integer',
          example: 1,
          description: 'Global rank position'
        },
        username: {
          type: 'string',
          example: 'focus_master'
        },
        highest_session_seconds: {
          type: 'integer',
          example: 3600,
          description: 'Highest single session time in seconds'
        },
        highest_session_date: {
          type: 'string',
          format: 'date-time',
          example: '2024-12-18T09:00:00Z',
          description: 'When the highest session occurred'
        },
        is_current_user: {
          type: 'boolean',
          example: false,
          description: 'True if this entry is the authenticated user'
        }
      }
    },
    LeaderboardResponse: {
      type: 'object',
      properties: {
        success: {
          type: 'boolean',
          example: true
        },
        leaderboard: {
          type: 'array',
          items: {
            $ref: '#/components/schemas/LeaderboardEntry'
          }
        },
        user_stats: {
          type: 'object',
          nullable: true,
          properties: {
            rank: {
              type: 'integer',
              nullable: true,
              example: 42
            },
            highest_session_seconds: {
              type: 'integer',
              nullable: true,
              example: 600
            },
            in_top_100: {
              type: 'boolean',
              example: true
            }
          }
        },
        timeframe: {
          type: 'string',
          example: 'all'
        },
        pagination: {
          type: 'object',
          properties: {
            total: {
              type: 'integer',
              example: 1250
            },
            limit: {
              type: 'integer',
              example: 100
            },
            offset: {
              type: 'integer',
              example: 0
            }
          }
        }
      }
    },
    UserStats: {
      type: 'object',
      properties: {
        success: {
          type: 'boolean',
          example: true
        },
        stats: {
          type: 'object',
          properties: {
            user: {
              $ref: '#/components/schemas/UserProfile'
            },
            sessions: {
              type: 'object',
              properties: {
                total: {
                  type: 'integer',
                  example: 15
                },
                total_time: {
                  type: 'integer',
                  example: 7200
                },
                avg_duration: {
                  type: 'number',
                  format: 'float',
                  example: 480.5
                },
                longest: {
                  type: 'integer',
                  example: 600
                },
                shortest: {
                  type: 'integer',
                  example: 60
                }
              }
            },
            highest_session: {
              type: 'object',
              nullable: true,
              properties: {
                duration_seconds: {
                  type: 'integer',
                  example: 600
                },
                completed_at: {
                  type: 'string',
                  format: 'date-time',
                  example: '2024-12-18T10:30:00Z'
                }
              }
            },
            recent_sessions: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  id: {
                    type: 'string',
                    format: 'uuid'
                  },
                  duration_seconds: {
                    type: 'integer'
                  },
                  completed_at: {
                    type: 'string',
                    format: 'date-time'
                  }
                }
              }
            }
          }
        }
      }
    },
    RankResponse: {
      type: 'object',
      properties: {
        success: {
          type: 'boolean',
          example: true
        },
        rank: {
          type: 'integer',
          nullable: true,
          example: 42
        },
        highest_session_seconds: {
          type: 'integer',
          example: 600
        },
        in_top_100: {
          type: 'boolean',
          example: true
        }
      }
    }
  },
    responses: {
      UnauthorizedError: {
        description: 'Authentication token is missing or invalid',
        content: {
          'application/json': {
            schema: {
              $ref: '#/components/schemas/Error'
            },
            example: {
              error: 'Authentication token required'
            }
          }
        }
      },
      ForbiddenError: {
        description: 'Insufficient permissions or email not verified',
        content: {
          'application/json': {
            schema: {
              $ref: '#/components/schemas/Error'
            },
            example: {
              error: 'Email verification required for Competitive Mode',
              requires_verification: true
            }
          }
        }
      },
      ValidationError: {
        description: 'Request validation failed',
        content: {
          'application/json': {
            schema: {
              $ref: '#/components/schemas/Error'
            },
            example: {
              error: 'Valid duration_seconds is required'
            }
          }
        }
      }
    },
    parameters: {
      // Common parameters will be added here
      limitParam: {
        name: 'limit',
        in: 'query',
        description: 'Number of items to return',
        schema: {
          type: 'integer',
          minimum: 1,
          maximum: 100,
          default: 20
        }
      },
      offsetParam: {
        name: 'offset',
        in: 'query',
        description: 'Number of items to skip',
        schema: {
          type: 'integer',
          minimum: 0,
          default: 0
        }
      },
      timeframeParam: {
        name: 'timeframe',
        in: 'query',
        description: 'Time period for filtering',
        schema: {
          type: 'string',
          enum: ['all', 'day', 'week', 'month'],
          default: 'all'
        }
      }
    }
  },
  security: [
    {
      bearerAuth: []
    }
  ]
};

const options = {
  swaggerDefinition,
  apis: [
    './src/routes/*.js',
    './src/controllers/*.js',
    './src/docs/*.js'
  ],
};

const swaggerSpec = swaggerJSDoc(options);

export default swaggerSpec;