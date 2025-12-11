import type { OpenAPIV3 } from 'openapi-types'

export function getCustomOpenApiExtensions(): {
  paths: OpenAPIV3.PathsObject
  components?: OpenAPIV3.ComponentsObject
  tags?: OpenAPIV3.TagObject[]
} {
  const paths: OpenAPIV3.PathsObject = {
    '/api/categories/by-slug': {
      get: {
        tags: ['Categories'],
        summary: 'Get category by slug',
        parameters: [
          { name: 'slug', in: 'query', required: true, schema: { type: 'string' } },
        ],
        responses: {
          '200': {
            description: 'Category found',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: { doc: { type: 'object', additionalProperties: true } },
                },
              },
            },
          },
          '400': { description: 'Bad request' },
          '500': { description: 'Server error' },
        },
      },
    },

    '/api/products/by-category': {
      get: {
        tags: ['Products'],
        summary: 'List products by category id',
        parameters: [
          { name: 'categoryId', in: 'query', required: true, schema: { type: 'string' } },
          { name: 'page', in: 'query', required: false, schema: { type: 'integer', minimum: 1 } },
          { name: 'sort', in: 'query', required: false, schema: { type: 'string' } },
          { name: 'productType', in: 'query', required: false, schema: { type: 'string' } },
          { name: 'gender', in: 'query', required: false, schema: { type: 'string' } },
        ],
        responses: {
          '200': {
            description: 'Ok',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    docs: { type: 'array', items: { type: 'object', additionalProperties: true } },
                    page: { type: 'integer' },
                    limit: { type: 'integer' },
                    totalDocs: { type: 'integer' },
                    totalPages: { type: 'integer' },
                    hasNextPage: { type: 'boolean' },
                    hasPrevPage: { type: 'boolean' },
                  },
                },
              },
            },
          },
          '400': { description: 'Bad request' },
          '500': { description: 'Server error' },
        },
      },
    },

    '/api/reviews': {
      post: {
        tags: ['Reviews'],
        summary: 'Create a product review',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['productId', 'customerName', 'customerEmail', 'rating', 'reviewText'],
                properties: {
                  productId: { type: 'string' },
                  customerName: { type: 'string' },
                  customerEmail: { type: 'string', format: 'email' },
                  rating: { type: 'integer', minimum: 1, maximum: 5 },
                  reviewText: { type: 'string' },
                },
              },
            },
          },
        },
        responses: {
          '201': {
            description: 'Created',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    message: { type: 'string' },
                    review: { type: 'string' },
                  },
                },
              },
            },
          },
          '400': { description: 'Bad request' },
          '401': { description: 'Unauthorized' },
          '404': { description: 'Not found' },
          '500': { description: 'Server error' },
        },
      },
    },

    '/api/update-profile': {
      post: {
        tags: ['Users'],
        summary: 'Update current user profile',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['firstName', 'lastName'],
                properties: {
                  firstName: { type: 'string' },
                  lastName: { type: 'string' },
                  contactNumber: { type: 'string', nullable: true },
                  birthdate: { type: 'string', format: 'date', nullable: true },
                  gender: { type: 'string', nullable: true },
                },
              },
            },
          },
        },
        responses: {
          '200': {
            description: 'Ok',
            content: {
              'application/json': { schema: { type: 'object', properties: { message: { type: 'string' } } } },
            },
          },
          '400': { description: 'Bad request' },
          '401': { description: 'Unauthorized' },
          '500': { description: 'Server error' },
        },
      },
    },

    // Authentication endpoints
    '/api/customers/login': {
      post: {
        tags: ['Auth'],
        summary: 'Customer login',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['email', 'password'],
                properties: {
                  email: { type: 'string', format: 'email' },
                  password: { type: 'string' },
                },
              },
            },
          },
        },
        responses: {
          '200': {
            description: 'Login successful',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    user: { type: 'object', additionalProperties: true },
                    token: { type: 'string' },
                  },
                },
              },
            },
          },
          '401': { description: 'Unauthorized' },
        },
      },
    },

    '/api/customers/logout': {
      post: {
        tags: ['Auth'],
        summary: 'Customer logout',
        responses: {
          '200': { description: 'Logged out successfully' },
        },
      },
    },

    '/api/customers/me': {
      get: {
        tags: ['Auth'],
        summary: 'Get current customer',
        responses: {
          '200': {
            description: 'Current customer',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    user: { type: 'object', additionalProperties: true },
                  },
                },
              },
            },
          },
          '401': { description: 'Unauthorized' },
        },
      },
    },

    '/api/customers/forgot-password': {
      post: {
        tags: ['Auth'],
        summary: 'Request password reset',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['email'],
                properties: {
                  email: { type: 'string', format: 'email' },
                },
              },
            },
          },
        },
        responses: {
          '200': {
            description: 'Password reset email sent',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    message: { type: 'string' },
                  },
                },
              },
            },
          },
        },
      },
    },

    '/api/customers/reset-password': {
      post: {
        tags: ['Auth'],
        summary: 'Reset password with token',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['password', 'passwordConfirm', 'token'],
                properties: {
                  password: { type: 'string' },
                  passwordConfirm: { type: 'string' },
                  token: { type: 'string' },
                },
              },
            },
          },
        },
        responses: {
          '200': {
            description: 'Password reset successful',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    message: { type: 'string' },
                  },
                },
              },
            },
          },
        },
      },
    },
  }

  const tags: OpenAPIV3.TagObject[] = [
    { name: 'Categories' },
    { name: 'Products' },
    { name: 'Reviews' },
    { name: 'Users' },
    { name: 'Auth' },
  ]

  return { paths, tags }
}


