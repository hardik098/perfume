import configPromise from '@payload-config'
import { getPayload } from 'payload'

// Create a singleton Payload client instance
let payloadClient: Awaited<ReturnType<typeof getPayload>> | null = null
let isInitializing = false

/**
 * Centralized Payload client factory
 * Ensures single instance across the application
 * Handles initialization errors gracefully
 */
export const getPayloadClient = async (): Promise<Awaited<ReturnType<typeof getPayload>>> => {
  // Return existing client if available
  if (payloadClient) {
    return payloadClient
  }

  // Prevent multiple simultaneous initializations
  if (isInitializing) {
    // Wait for initialization to complete
    while (isInitializing) {
      await new Promise(resolve => setTimeout(resolve, 100))
    }
    if (payloadClient) {
      return payloadClient
    }
  }

  try {
    isInitializing = true
    payloadClient = await getPayload({ config: configPromise })
    return payloadClient
  } catch (error) {
    // Failed to initialize Payload client - throw error with message
    throw new Error(`Payload client initialization failed: ${error instanceof Error ? error.message : 'Unknown error'}`)
  } finally {
    isInitializing = false
  }
}

/**
 * Reset the client instance (useful for testing or reconnection)
 */
export const resetPayloadClient = (): void => {
  payloadClient = null
  isInitializing = false
}

/**
 * Check if client is initialized
 */
export const isPayloadClientReady = (): boolean => {
  return payloadClient !== null
}

// Export the client for direct use
export { getPayloadClient as payload }
