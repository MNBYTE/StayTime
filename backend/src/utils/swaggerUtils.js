/**
 * Utility functions for Swagger documentation
 */

/**
 * Common response schemas
 */
export const responses = {
  200: {
    description: 'Success',
    content: {
      'application/json': {
        schema: {
          type: 'object',
          properties: {
            success: { type: 'boolean', example: true }
          }
        }
      }
    }
  },
  201: {
    description: 'Created successfully',
    content: {
      'application/json': {
        schema: {
          type: 'object',
          properties: {
            success: { type: 'boolean', example: true }
          }
        }
      }
    }
  },
  400: {
    description: 'Bad request',
    content: {
      'application/json': {
        schema: {
          $ref: '#/components/schemas/Error'
        }
      }
    }
  },
  401: {
    $ref: '#/components/responses/UnauthorizedError'
  },
  403: {
    $ref: '#/components/responses/ForbiddenError'
  },
  404: {
    description: 'Resource not found',
    content: {
      'application/json': {
        schema: {
          $ref: '#/components/schemas/Error'
        },
        example: {
          error: 'User not found'
        }
      }
    }
  },
  500: {
    description: 'Internal server error',
    content: {
      'application/json': {
        schema: {
          $ref: '#/components/schemas/Error'
        }
      }
    }
  }
};

/**
 * Creates a standardized parameter object
 */
export const createParam = (name, description, required = false, schema = { type: 'string' }) => ({
  name,
  in: 'query',
  description,
  required,
  schema
});

/**
 * Creates a request body schema
 */
export const createRequestBody = (description, requiredProps = [], example = {}) => ({
  description,
  required: requiredProps.length > 0,
  content: {
    'application/json': {
      schema: {
        type: 'object',
        required: requiredProps,
        properties: example,
        example
      }
    }
  }
});

/**
 * Security requirement object
 */
export const security = [{ bearerAuth: [] }];

/**
 * No security (public endpoints)
 */
export const noSecurity = [];

/**
 * Tag helper
 */
export const tag = (name) => ({ tags: [name] });