/**
 * WhatsApp Notification Service
 * 
 * Centralized service for sending WhatsApp notifications.
 * 
 * CURRENT IMPLEMENTATION: Dummy (console.log)
 * FUTURE: Replace sendMessage() function with actual WhatsApp Business API integration
 * 
 * Usage:
 * ```ts
 * import { whatsappService } from '@/lib/whatsapp/service'
 * 
 * await whatsappService.send('order_placed', {
 *   orderId: '123',
 *   customerName: 'John Doe',
 *   amount: 1500,
 *   itemCount: 2
 * }, '+919876543210')
 * ```
 */

import { generateWhatsAppMessage, type WhatsAppTemplateName, type WhatsAppTemplateParams } from './templates'

export interface WhatsAppSendOptions {
  /**
   * Phone number in international format (e.g., +919876543210)
   * Should include country code without + or with +
   */
  phoneNumber: string
  /**
   * Template name to use
   */
  templateName: WhatsAppTemplateName
  /**
   * Template parameters
   */
  params: WhatsAppTemplateParams[WhatsAppTemplateName]
  /**
   * Optional: Override the generated message
   */
  customMessage?: string
}

export interface WhatsAppSendResult {
  success: boolean
  messageId?: string
  error?: string
}

class WhatsAppService {
  /**
   * Format phone number to international format
   * Ensures it starts with country code
   */
  private formatPhoneNumber(phoneNumber: string): string {
    // Remove all spaces, dashes, and parentheses
    let formatted = phoneNumber.replace(/[\s\-()]/g, '')

    // If doesn't start with +, assume it's Indian number and add +91
    if (!formatted.startsWith('+')) {
      // If starts with 0, remove it
      if (formatted.startsWith('0')) {
        formatted = formatted.substring(1)
      }
      // If doesn't start with country code, add +91 (India)
      if (!formatted.startsWith('91') && formatted.length === 10) {
        formatted = `91${formatted}`
      }
      formatted = `+${formatted}`
    }

    return formatted
  }

  /**
   * Validate phone number format
   */
  private validatePhoneNumber(phoneNumber: string): boolean {
    const formatted = this.formatPhoneNumber(phoneNumber)
    // Basic validation: should be + followed by 10-15 digits
    const phoneRegex = /^\+[1-9]\d{9,14}$/
    return phoneRegex.test(formatted)
  }

  /**
   * Send WhatsApp message
   * 
   * CURRENT: Logs to console (dummy implementation)
   * FUTURE: Replace with actual WhatsApp Business API call
   */
  async send(options: WhatsAppSendOptions): Promise<WhatsAppSendResult> {
    try {
      const { phoneNumber, templateName, params, customMessage } = options

      // Validate phone number
      if (!this.validatePhoneNumber(phoneNumber)) {
        return {
          success: false,
          error: `Invalid phone number format: ${phoneNumber}`,
        }
      }

      const formattedPhone = this.formatPhoneNumber(phoneNumber)

      // Generate message from template
      const message = customMessage || generateWhatsAppMessage(templateName, params)

      // ============================================
      // DUMMY IMPLEMENTATION (Console Log)
      // ============================================
      // TODO: Replace this with actual WhatsApp Business API integration
      console.log('='.repeat(80))
      console.log('📱 WHATSAPP NOTIFICATION (DUMMY)')
      console.log('='.repeat(80))
      console.log(`To: ${formattedPhone}`)
      console.log(`Template: ${templateName}`)
      console.log(`Params:`, JSON.stringify(params, null, 2))
      console.log('-'.repeat(80))
      console.log('Message:')
      console.log(message)
      console.log('='.repeat(80))
      // ============================================

      // FUTURE IMPLEMENTATION EXAMPLE:
      // const response = await fetch('https://api.whatsapp.com/v1/messages', {
      //   method: 'POST',
      //   headers: {
      //     'Authorization': `Bearer ${process.env.WHATSAPP_API_TOKEN}`,
      //     'Content-Type': 'application/json',
      //   },
      //   body: JSON.stringify({
      //     to: formattedPhone,
      //     template: templateName,
      //     parameters: params,
      //   }),
      // })
      // const data = await response.json()
      // return {
      //   success: response.ok,
      //   messageId: data.message_id,
      //   error: data.error?.message,
      // }

      // Simulate success for dummy implementation
      return {
        success: true,
        messageId: `dummy_${Date.now()}`,
      }
    } catch (error) {
      console.error('Error sending WhatsApp message:', error)
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      }
    }
  }

  /**
   * Send WhatsApp message with automatic phone number extraction
   * Tries to get phone number from user or order
   */
  async sendToUser<T extends WhatsAppTemplateName>(
    templateName: T,
    params: WhatsAppTemplateParams[T],
    phoneNumber?: string | null,
  ): Promise<WhatsAppSendResult> {
    if (!phoneNumber) {
      return {
        success: false,
        error: 'Phone number is required',
      }
    }

    return this.send({
      phoneNumber,
      templateName,
      params,
    })
  }
}

// Export singleton instance
export const whatsappService = new WhatsAppService()

// Export for convenience
export const sendWhatsApp = whatsappService.send.bind(whatsappService)
export const sendWhatsAppToUser = whatsappService.sendToUser.bind(whatsappService)

