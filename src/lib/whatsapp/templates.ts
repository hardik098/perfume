/**
 * WhatsApp Message Templates
 * 
 * These templates define the structure for all WhatsApp notifications.
 * Each template has a name, required parameters, and a function to generate the message.
 * 
 * When you integrate WhatsApp Business API, you'll replace the message generation
 * with actual template API calls.
 */

export type WhatsAppTemplateName =
  | 'order_placed'
  | 'payment_success'
  | 'order_shipped'
  | 'order_delivered'
  | 'order_cancelled'
  | 'order_refunded'
  | 'order_status_updated'
  | 'welcome'
  | 'password_reset'
  | 'otp'

export interface WhatsAppTemplateParams {
  order_placed: {
    orderId: string
    customerName: string
    amount: number
    currency?: string
    itemCount: number
  }
  payment_success: {
    orderId: string
    customerName: string
    amount: number
    currency?: string
    paymentId?: string
  }
  order_shipped: {
    orderId: string
    customerName: string
    trackingNumber?: string
    estimatedDelivery?: string
  }
  order_delivered: {
    orderId: string
    customerName: string
  }
  order_cancelled: {
    orderId: string
    customerName: string
    reason?: string
    refundProcessed?: boolean
  }
  order_refunded: {
    orderId: string
    customerName: string
    amount: number
    currency?: string
    refundId?: string
  }
  order_status_updated: {
    orderId: string
    customerName: string
    status: string
    trackingNumber?: string
  }
  welcome: {
    customerName: string
  }
  password_reset: {
    customerName: string
    resetLink: string
  }
  otp: {
    otp: string
    customerName?: string
    purpose?: string
    expiryMinutes?: number
  }
}

/**
 * Generate WhatsApp message from template
 */
export function generateWhatsAppMessage<T extends WhatsAppTemplateName>(
  templateName: T,
  params: WhatsAppTemplateParams[T],
): string {
  switch (templateName) {
    case 'order_placed':
      return generateOrderPlacedMessage(params as WhatsAppTemplateParams['order_placed'])
    case 'payment_success':
      return generatePaymentSuccessMessage(params as WhatsAppTemplateParams['payment_success'])
    case 'order_shipped':
      return generateOrderShippedMessage(params as WhatsAppTemplateParams['order_shipped'])
    case 'order_delivered':
      return generateOrderDeliveredMessage(params as WhatsAppTemplateParams['order_delivered'])
    case 'order_cancelled':
      return generateOrderCancelledMessage(params as WhatsAppTemplateParams['order_cancelled'])
    case 'order_refunded':
      return generateOrderRefundedMessage(params as WhatsAppTemplateParams['order_refunded'])
    case 'order_status_updated':
      return generateOrderStatusUpdatedMessage(params as WhatsAppTemplateParams['order_status_updated'])
    case 'welcome':
      return generateWelcomeMessage(params as WhatsAppTemplateParams['welcome'])
    case 'password_reset':
      return generatePasswordResetMessage(params as WhatsAppTemplateParams['password_reset'])
    case 'otp':
      return generateOTPMessage(params as WhatsAppTemplateParams['otp'])
    default:
      throw new Error(`Unknown template: ${templateName}`)
  }
}

// Template message generators

function generateOrderPlacedMessage(params: WhatsAppTemplateParams['order_placed']): string {
  const currency = params.currency || 'INR'
  return `🎉 Order Confirmed!

Hi ${params.customerName},

Your order #${params.orderId} has been placed successfully!

📦 Items: ${params.itemCount}
💰 Amount: ${currency} ${params.amount.toFixed(2)}

We're processing your order and will notify you once it's shipped.

Thank you for shopping with us!`
}

function generatePaymentSuccessMessage(params: WhatsAppTemplateParams['payment_success']): string {
  const currency = params.currency || 'INR'
  return `✅ Payment Successful!

Hi ${params.customerName},

Your payment for order #${params.orderId} has been confirmed!

💰 Amount Paid: ${currency} ${params.amount.toFixed(2)}
${params.paymentId ? `💳 Payment ID: ${params.paymentId}` : ''}

Your order is now being processed. We'll keep you updated on the status.

Thank you for your purchase!`
}

function generateOrderShippedMessage(params: WhatsAppTemplateParams['order_shipped']): string {
  let message = `🚚 Order Shipped!

Hi ${params.customerName},

Great news! Your order #${params.orderId} has been shipped.`

  if (params.trackingNumber) {
    message += `\n\n📦 Tracking Number: ${params.trackingNumber}`
  }

  if (params.estimatedDelivery) {
    message += `\n📅 Estimated Delivery: ${params.estimatedDelivery}`
  }

  message += `\n\nYou can track your order status anytime. Thank you for your patience!`

  return message
}

function generateOrderDeliveredMessage(params: WhatsAppTemplateParams['order_delivered']): string {
  return `🎊 Order Delivered!

Hi ${params.customerName},

Your order #${params.orderId} has been delivered successfully!

We hope you love your purchase. If you have any questions or need assistance, please don't hesitate to reach out.

Thank you for shopping with us!`
}

function generateOrderCancelledMessage(params: WhatsAppTemplateParams['order_cancelled']): string {
  let message = `❌ Order Cancelled

Hi ${params.customerName},

Your order #${params.orderId} has been cancelled.`

  if (params.reason) {
    message += `\n\nReason: ${params.reason}`
  }

  if (params.refundProcessed) {
    message += `\n\n💰 Refund has been processed and will be credited to your account within 5-7 business days.`
  }

  message += `\n\nIf you have any questions, please contact our support team.`

  return message
}

function generateOrderRefundedMessage(params: WhatsAppTemplateParams['order_refunded']): string {
  const currency = params.currency || 'INR'
  let message = `💰 Refund Processed

Hi ${params.customerName},

Your refund for order #${params.orderId} has been processed.

💵 Refund Amount: ${currency} ${params.amount.toFixed(2)}`

  if (params.refundId) {
    message += `\n🆔 Refund ID: ${params.refundId}`
  }

  message += `\n\nThe amount will be credited to your original payment method within 5-7 business days.

If you have any questions, please contact our support team.`

  return message
}

function generateOrderStatusUpdatedMessage(params: WhatsAppTemplateParams['order_status_updated']): string {
  let message = `📋 Order Status Update

Hi ${params.customerName},

Your order #${params.orderId} status has been updated.

📊 New Status: ${params.status.toUpperCase()}`

  if (params.trackingNumber) {
    message += `\n📦 Tracking Number: ${params.trackingNumber}`
  }

  message += `\n\nYou can check your order details anytime. Thank you for your patience!`

  return message
}

function generateWelcomeMessage(params: WhatsAppTemplateParams['welcome']): string {
  return `👋 Welcome!

Hi ${params.customerName},

Thank you for joining us! We're excited to have you.

Explore our collection and enjoy exclusive offers. If you need any help, we're here for you.

Happy shopping! 🛍️`
}

function generatePasswordResetMessage(params: WhatsAppTemplateParams['password_reset']): string {
  return `🔐 Password Reset Request

Hi ${params.customerName},

You requested to reset your password. Click the link below to reset:

${params.resetLink}

This link will expire in 24 hours.

If you didn't request this, please ignore this message.`
}

function generateOTPMessage(params: WhatsAppTemplateParams['otp']): string {
  const customerName = params.customerName ? `Hi ${params.customerName},\n\n` : ''
  const purpose = params.purpose ? `for ${params.purpose}` : ''
  const expiry = params.expiryMinutes || 10

  return `${customerName}🔐 Your OTP ${purpose}

Your One-Time Password (OTP) is:

**${params.otp}**

This OTP is valid for ${expiry} minutes only.

⚠️ Please do not share this OTP with anyone. We will never ask for your OTP.

If you didn't request this OTP, please ignore this message or contact support immediately.`
}

