# Environment Variables

This document lists all required and optional environment variables for the application.

## Required Variables

### Database
- `DATABASE_URI` - MongoDB connection string
  - Format: `mongodb://localhost:27017/your-database` or `mongodb+srv://user:pass@cluster.mongodb.net/database`
  - Required for: Database connection

### Payload CMS
- `PAYLOAD_SECRET` - Secret key for JWT token signing and encryption
  - Format: Any secure random string (minimum 32 characters recommended)
  - Required for: JWT token generation and verification
  - **Security**: Keep this secret and never commit it to version control

### Next.js
- `NEXT_PUBLIC_SERVER_URL` - Public server URL
  - Format: `http://localhost:3000` (development) or `https://yourdomain.com` (production)
  - Required for: API routes and public URLs

## Optional Variables

### WhatsApp Integration (OTP Delivery)
- `WHATSAPP_API_KEY` - WhatsApp Business API key
  - Format: String
  - Required for: Sending OTP via WhatsApp (currently using console logging as fallback)
  - Default: Not set (OTP logged to console)

- `WHATSAPP_PHONE_NUMBER_ID` - WhatsApp Business Phone Number ID
  - Format: String
  - Required for: WhatsApp API integration
  - Default: Not set

- `WHATSAPP_ACCESS_TOKEN` - WhatsApp Business API access token
  - Format: String
  - Required for: WhatsApp API authentication
  - Default: Not set

### AWS S3 (Media Storage)
- `S3_BUCKET` - AWS S3 bucket name for media storage
- `S3_REGION` - AWS S3 region
- `AWS_ACCESS_KEY_ID` - AWS access key ID
- `AWS_SECRET_ACCESS_KEY` - AWS secret access key

### Email (if using email features)
- `SMTP_HOST` - SMTP server host
- `SMTP_PORT` - SMTP server port
- `SMTP_USER` - SMTP username
- `SMTP_PASSWORD` - SMTP password
- `SMTP_FROM_EMAIL` - From email address

### Other
- `NODE_ENV` - Environment mode
  - Values: `development`, `production`, `test`
  - Default: `development`

## Setup Instructions

1. Copy `.env.example` to `.env` (if it exists) or create a new `.env` file
2. Fill in all required variables
3. For production, ensure all secrets are properly secured
4. Never commit `.env` files to version control

## OTP Authentication

The application uses OTP-based authentication via mobile numbers. The OTP is currently sent via console logging. To enable WhatsApp delivery:

1. Set up WhatsApp Business API
2. Configure `WHATSAPP_API_KEY`, `WHATSAPP_PHONE_NUMBER_ID`, and `WHATSAPP_ACCESS_TOKEN`
3. Update `src/lib/whatsapp/service.ts` to use the actual API

## Security Notes

- All secrets should be at least 32 characters long
- Use different secrets for development and production
- Rotate secrets periodically
- Never expose secrets in client-side code
- Use environment variable management tools in production (e.g., AWS Secrets Manager, Vercel Environment Variables)

