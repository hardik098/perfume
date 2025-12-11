/**
 * WhatsApp Notification Helpers
 * 
 * Helper functions to extract customer information and send notifications
 */

import type { Order, User } from '@/payload-types'
import { whatsappService } from './service'

/**
 * Get customer phone number from order
 * Tries multiple sources: customer.contactNumber, shippingAddress.phone, customerEmail
 */
export async function getCustomerPhoneFromOrder(
  order: Order,
  payload: { findByID: <T extends 'users'>(args: { collection: T; id: string; overrideAccess?: boolean }) => Promise<User | null> },
): Promise<string | null> {
  // Try to get phone from customer relationship
  if (order.customer) {
    const customerId = typeof order.customer === 'object' ? order.customer.id : order.customer
    if (customerId) {
      try {
        const customer = await payload.findByID({
          collection: 'users',
          id: customerId,
          overrideAccess: true,
        })
        if (customer && customer.contactNumber) {
          return customer.contactNumber
        }
      } catch (_error) {
        // Customer not found or error, continue to next option
      }
    }
  }

  // Try to get phone from shipping address
  if (order.shippingAddress && typeof order.shippingAddress === 'object') {
    const shippingAddress = order.shippingAddress as { phone?: string }
    if (shippingAddress.phone) {
      return shippingAddress.phone
    }
  }

  // Note: Order type only has shippingAddress, not billingAddress

  // No phone number found
  return null
}

/**
 * Get customer name from order
 */
export async function getCustomerNameFromOrder(
  order: Order,
  payload: { findByID: <T extends 'users'>(args: { collection: T; id: string; overrideAccess?: boolean }) => Promise<User | null> },
): Promise<string> {
  // Try to get name from customer relationship
  if (order.customer) {
    const customerId = typeof order.customer === 'object' ? order.customer.id : order.customer
    if (customerId) {
      try {
        const customer = await payload.findByID({
          collection: 'users',
          id: customerId,
          overrideAccess: true,
        })
        if (customer) {
          if (customer.firstName) {
            return customer.lastName ? `${customer.firstName} ${customer.lastName}` : customer.firstName
          }
        }
      } catch (_error) {
        // Customer not found, continue to next option
      }
    }
  }

  // Try to get name from shipping address
  if (order.shippingAddress && typeof order.shippingAddress === 'object') {
    const shippingAddress = order.shippingAddress as { firstName?: string; lastName?: string }
    if (shippingAddress.firstName) {
      return shippingAddress.lastName
        ? `${shippingAddress.firstName} ${shippingAddress.lastName}`
        : shippingAddress.firstName
    }
  }

  // Default fallback
  return 'Customer'
}

/**
 * Send order placed notification
 */
export async function notifyOrderPlaced(order: Order, payload: Parameters<typeof getCustomerPhoneFromOrder>[1]): Promise<void> {
  try {
    const phoneNumber = await getCustomerPhoneFromOrder(order, payload)
    if (!phoneNumber) {
      console.warn('Cannot send WhatsApp notification: No phone number found for order', order.id)
      return
    }

    const customerName = await getCustomerNameFromOrder(order, payload)
    const itemCount = order.items?.length || 0

    await whatsappService.sendToUser('order_placed', {
      orderId: order.id,
      customerName,
      amount: order.amount || 0,
      currency: order.currency || 'INR',
      itemCount,
    }, phoneNumber)
  } catch (error) {
    console.error('Error sending order placed WhatsApp notification:', error)
    // Don't throw - notification failure shouldn't break the order flow
  }
}

/**
 * Send payment success notification
 */
export async function notifyPaymentSuccess(
  order: Order,
  payload: Parameters<typeof getCustomerPhoneFromOrder>[1],
  paymentId?: string,
): Promise<void> {
  try {
    const phoneNumber = await getCustomerPhoneFromOrder(order, payload)
    if (!phoneNumber) {
      console.warn('Cannot send WhatsApp notification: No phone number found for order', order.id)
      return
    }

    const customerName = await getCustomerNameFromOrder(order, payload)

    await whatsappService.sendToUser('payment_success', {
      orderId: order.id,
      customerName,
      amount: order.amount || 0,
      currency: order.currency || 'INR',
      paymentId,
    }, phoneNumber)
  } catch (error) {
    console.error('Error sending payment success WhatsApp notification:', error)
  }
}

/**
 * Send order status update notification
 */
export async function notifyOrderStatusUpdate(
  order: Order,
  payload: Parameters<typeof getCustomerPhoneFromOrder>[1],
  status: string,
  trackingNumber?: string,
): Promise<void> {
  try {
    const phoneNumber = await getCustomerPhoneFromOrder(order, payload)
    if (!phoneNumber) {
      console.warn('Cannot send WhatsApp notification: No phone number found for order', order.id)
      return
    }

    const customerName = await getCustomerNameFromOrder(order, payload)

    // Use specific templates for certain statuses
    if (status === 'shipped') {
      await whatsappService.sendToUser('order_shipped', {
        orderId: order.id,
        customerName,
        trackingNumber,
      }, phoneNumber)
    } else if (status === 'delivered') {
      await whatsappService.sendToUser('order_delivered', {
        orderId: order.id,
        customerName,
      }, phoneNumber)
    } else {
      // Generic status update
      await whatsappService.sendToUser('order_status_updated', {
        orderId: order.id,
        customerName,
        status,
        trackingNumber,
      }, phoneNumber)
    }
  } catch (error) {
    console.error('Error sending order status update WhatsApp notification:', error)
  }
}

/**
 * Send order cancelled notification
 */
export async function notifyOrderCancelled(
  order: Order,
  payload: Parameters<typeof getCustomerPhoneFromOrder>[1],
  reason?: string,
  refundProcessed?: boolean,
): Promise<void> {
  try {
    const phoneNumber = await getCustomerPhoneFromOrder(order, payload)
    if (!phoneNumber) {
      console.warn('Cannot send WhatsApp notification: No phone number found for order', order.id)
      return
    }

    const customerName = await getCustomerNameFromOrder(order, payload)

    await whatsappService.sendToUser('order_cancelled', {
      orderId: order.id,
      customerName,
      reason,
      refundProcessed,
    }, phoneNumber)
  } catch (error) {
    console.error('Error sending order cancelled WhatsApp notification:', error)
  }
}

/**
 * Send order refunded notification
 */
export async function notifyOrderRefunded(
  order: Order,
  payload: Parameters<typeof getCustomerPhoneFromOrder>[1],
  refundId?: string,
): Promise<void> {
  try {
    const phoneNumber = await getCustomerPhoneFromOrder(order, payload)
    if (!phoneNumber) {
      console.warn('Cannot send WhatsApp notification: No phone number found for order', order.id)
      return
    }

    const customerName = await getCustomerNameFromOrder(order, payload)

    await whatsappService.sendToUser('order_refunded', {
      orderId: order.id,
      customerName,
      amount: order.amount || 0,
      currency: order.currency || 'INR',
      refundId,
    }, phoneNumber)
  } catch (error) {
    console.error('Error sending order refunded WhatsApp notification:', error)
  }
}

/**
 * Send OTP notification
 */
export async function notifyOTP(
  phoneNumber: string,
  otp: string,
  options?: {
    customerName?: string
    purpose?: string
    expiryMinutes?: number
  },
): Promise<void> {
  try {
    await whatsappService.sendToUser('otp', {
      otp,
      customerName: options?.customerName,
      purpose: options?.purpose,
      expiryMinutes: options?.expiryMinutes || 10,
    }, phoneNumber)
  } catch (error) {
    console.error('Error sending OTP WhatsApp notification:', error)
    throw error // Re-throw for OTP as it's critical
  }
}

