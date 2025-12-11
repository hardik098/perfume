import { ERROR_MESSAGES } from './constants'

/**
 * Centralized Error Handling System
 * Provides consistent error handling across the application
 */

/**
 * Custom error class for application errors
 */
export class AppError extends Error {
  public readonly code?: string
  public readonly status?: number
  public readonly details?: unknown

  constructor(message: string, code?: string, status?: number, details?: unknown) {
    super(message)
    this.name = 'AppError'
    this.code = code
    this.status = status
    this.details = details
  }
}

/**
 * Error types for better error handling
 */
export enum ErrorType {
  NETWORK_ERROR = 'NETWORK_ERROR',
  VALIDATION_ERROR = 'VALIDATION_ERROR',
  AUTHENTICATION_ERROR = 'AUTHENTICATION_ERROR',
  AUTHORIZATION_ERROR = 'AUTHORIZATION_ERROR',
  NOT_FOUND_ERROR = 'NOT_FOUND_ERROR',
  SERVER_ERROR = 'SERVER_ERROR',
  UNKNOWN_ERROR = 'UNKNOWN_ERROR',
}

/**
 * Error handler for different types of errors
 */
export const handleError = (error: unknown): AppError => {
  // If it's already an AppError, return it
  if (error instanceof AppError) {
    return error
  }

  // Handle different error types
  if (error instanceof Error) {
    // Network errors
    if (error.message.includes('fetch') || error.message.includes('network')) {
      return new AppError(
        'Network error occurred. Please check your connection.',
        ErrorType.NETWORK_ERROR,
        0
      )
    }

    // Payload client errors
    if (error.message.includes('Payload client initialization failed')) {
      return new AppError(
        'Failed to connect to the server. Please try again later.',
        ErrorType.SERVER_ERROR,
        500
      )
    }

    // Generic error
    return new AppError(
      error.message || 'An unexpected error occurred',
      ErrorType.UNKNOWN_ERROR,
      500
    )
  }

  // Unknown error type
  return new AppError(
    'An unexpected error occurred',
    ErrorType.UNKNOWN_ERROR,
    500,
    error
  )
}

/**
 * Error messages for user display
 */
export const getErrorMessage = (error: AppError): string => {
  switch (error.code) {
    case ErrorType.NETWORK_ERROR:
      return ERROR_MESSAGES.NETWORK_ERROR
    case ErrorType.AUTHENTICATION_ERROR:
      return ERROR_MESSAGES.UNAUTHORIZED
    case ErrorType.AUTHORIZATION_ERROR:
      return ERROR_MESSAGES.FORBIDDEN
    case ErrorType.NOT_FOUND_ERROR:
      return ERROR_MESSAGES.PRODUCT_NOT_FOUND
    case ErrorType.SERVER_ERROR:
      return ERROR_MESSAGES.SERVER_UNAVAILABLE
    case ErrorType.VALIDATION_ERROR:
      return ERROR_MESSAGES.INVALID_FORMAT
    default:
      return error.message || ERROR_MESSAGES.UNEXPECTED_ERROR
  }
}

/**
 * Check if error is retryable
 */
export const isRetryableError = (error: AppError): boolean => {
  return (
    error.code === ErrorType.NETWORK_ERROR ||
    error.code === ErrorType.SERVER_ERROR ||
    (error.status !== undefined && error.status >= 500)
  )
}
