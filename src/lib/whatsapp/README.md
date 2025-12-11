# WhatsApp Notification System

Centralized WhatsApp notification system with template-based messaging.

## Overview

This system provides a centralized way to send WhatsApp notifications throughout the application. Currently uses console.log as a dummy implementation, ready to be replaced with WhatsApp Business API.

## Features

- ✅ Template-based message generation
- ✅ Centralized service for all notifications
- ✅ Automatic phone number extraction from orders/users
- ✅ Type-safe template parameters
- ✅ Easy to replace dummy implementation with real API
- ✅ Non-blocking (notification failures don't break main flow)

## Structure

```
src/lib/whatsapp/
├── index.ts          # Main exports
├── service.ts        # WhatsApp service (send messages)
├── templates.ts      # Message templates
├── helpers.ts        # Helper functions for order notifications
└── README.md         # This file
```

## Available Templates

1. **order_placed** - When order is created
2. **payment_success** - When payment is confirmed
3. **order_shipped** - When order is shipped
4. **order_delivered** - When order is delivered
5. **order_cancelled** - When order is cancelled
6. **order_refunded** - When refund is processed
7. **order_status_updated** - Generic status update
8. **welcome** - Welcome message for new users
9. **password_reset** - Password reset link

## Usage

### Basic Usage

```typescript
import { whatsappService } from '@/lib/whatsapp'

// Send a notification
await whatsappService.send({
  phoneNumber: '+919876543210',
  templateName: 'order_placed',
  params: {
    orderId: '123',
    customerName: 'John Doe',
    amount: 1500,
    itemCount: 2,
  },
})
```

### Using Helpers (Recommended)

```typescript
import { notifyPaymentSuccess } from '@/lib/whatsapp/helpers'

// Automatically extracts phone number and customer name from order
await notifyPaymentSuccess(order, payload, paymentId)
```

## Phone Number Format

The system automatically formats phone numbers:
- Accepts: `9876543210`, `+919876543210`, `919876543210`
- Defaults to India (+91) if country code not provided
- Validates format before sending

## Current Implementation (Dummy)

Currently, all notifications are logged to console with this format:

```
================================================================================
📱 WHATSAPP NOTIFICATION (DUMMY)
================================================================================
To: +919876543210
Template: order_placed
Params: { ... }
--------------------------------------------------------------------------------
Message:
🎉 Order Confirmed!
...
================================================================================
```

## Future Implementation

To replace with WhatsApp Business API:

1. **Update `src/lib/whatsapp/service.ts`**:
   - Replace the `send()` method's dummy implementation
   - Add environment variables for API credentials
   - Implement actual API call

2. **Example Implementation**:

```typescript
// In service.ts send() method
const response = await fetch('https://api.whatsapp.com/v1/messages', {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${process.env.WHATSAPP_API_TOKEN}`,
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    to: formattedPhone,
    template: templateName,
    parameters: params,
  }),
})

const data = await response.json()
return {
  success: response.ok,
  messageId: data.message_id,
  error: data.error?.message,
}
```

3. **Add Environment Variables**:
```env
WHATSAPP_API_TOKEN=your_token_here
WHATSAPP_API_URL=https://api.whatsapp.com/v1
```

## Integration Points

Notifications are automatically sent at these points:

1. **Payment Success** - `src/app/api/razorpay/verify-payment/route.ts`
2. **Order Cancelled** - `src/app/api/orders/[id]/cancel/route.ts`
3. **Order Status Updated** - `src/app/api/orders/[id]/status/route.ts`
4. **Order Refunded** - `src/app/api/orders/[id]/refund/route.ts`

## Phone Number Sources

The system tries to get phone number in this order:

1. `user.contactNumber` (from customer relationship)
2. `shippingAddress.phone`
3. `billingAddress.phone`
4. Returns `null` if none found (notification skipped)

## Customization

### Adding New Templates

1. Add template name to `WhatsAppTemplateName` type in `templates.ts`
2. Add params interface to `WhatsAppTemplateParams`
3. Add case in `generateWhatsAppMessage()`
4. Create message generator function

### Modifying Messages

Edit the message generator functions in `templates.ts`:

```typescript
function generateOrderPlacedMessage(params: WhatsAppTemplateParams['order_placed']): string {
  return `Your custom message here...`
}
```

## Error Handling

- Notification failures are caught and logged
- Main application flow continues even if notification fails
- Errors don't break order processing or payment verification

## Testing

To test notifications:

1. Place an order
2. Check console logs for WhatsApp notification output
3. Verify phone number format and message content

## Notes

- Phone numbers are automatically formatted to international format
- All notifications are non-blocking (async, errors caught)
- Template parameters are type-safe
- Easy to add new notification types

