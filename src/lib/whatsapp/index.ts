/**
 * WhatsApp Notification Module
 * 
 * Centralized WhatsApp notification system with templates.
 * 
 * This module provides:
 * - Template-based message generation
 * - Centralized service for sending notifications
 * - Easy integration with order flow
 * - Dummy implementation (console.log) ready to replace with WhatsApp Business API
 * 
 * @example
 * ```ts
 * import { whatsappService } from '@/lib/whatsapp'
 * 
 * // Send order confirmation
 * await whatsappService.sendToUser('order_placed', {
 *   orderId: order.id,
 *   customerName: user.firstName || 'Customer',
 *   amount: order.amount,
 *   itemCount: order.items.length,
 * }, user.contactNumber)
 * ```
 */

export { whatsappService, sendWhatsApp, sendWhatsAppToUser } from './service'
export type { WhatsAppSendOptions, WhatsAppSendResult } from './service'
export { generateWhatsAppMessage } from './templates'
export type { WhatsAppTemplateName, WhatsAppTemplateParams } from './templates'

