# InstantDB Integration Guide

This guide explains how to set up and use InstantDB with magic code authentication in your chocolate e-commerce application.

## Overview

InstantDB has been integrated to provide:
- **Magic Code Authentication**: Passwordless authentication using email-based codes
- **Real-time Database**: Direct client-side database queries with real-time updates
- **Products Management**: Seamless product data storage and retrieval

## Quick Setup

### 1. Get Your InstantDB App ID

1. Visit [InstantDB Dashboard](https://instantdb.com/dash)
2. Create a new app or use an existing one
3. Copy your App ID from the dashboard

### 2. Configure Environment Variables

1. Copy `.env.example` to `.env.local`
2. Add your InstantDB App ID:

```bash
INSTANT_APP_ID=your_app_id_here
```

### 3. Set Up Your Schema

The application uses the following schema defined in `src/lib/instant.ts`:

```typescript
const schema = {
  products: {
    id: 'string',
    name: 'string',
    description: 'string',
    price: 'number',
    image: 'string',
    category: 'string',
    publish: 'string', // 'published', 'draft', etc.
    pos: 'number', // position for ordering
    createdat: 'string',
    updatedat: 'string',
  },
  users: {
    id: 'string',
    email: 'string',
    created_at: 'string',
    updated_at: 'string',
  },
  auth_codes: {
    id: 'string',
    email: 'string',
    code: 'string',
    expires_at: 'string',
    used: 'boolean',
    created_at: 'string',
  }
};
```

### 4. Test the Integration

1. Start your development server: `npm run dev`
2. Visit `/auth-demo` to test the authentication flow
3. Try the magic code authentication process

## Architecture

### File Structure

```
src/
├── lib/
│   ├── instant.ts          # InstantDB client and helpers
│   └── turso.ts            # Legacy Turso client (can be removed)
├── pages/api/
│   ├── auth/
│   │   ├── send-code.ts    # Send magic code endpoint
│   │   ├── verify-code.ts  # Verify magic code endpoint
│   │   └── logout.ts       # Logout endpoint
│   └── products.ts         # Updated products API
├── components/
│   └── AuthComponent.tsx   # React authentication component
└── pages/
    └── auth-demo.astro     # Demo page for testing
```

### Authentication Flow

1. **Send Code**: User enters email → API generates 6-digit code → Code stored in InstantDB
2. **Verify Code**: User enters code → API validates code → Returns user session
3. **Session Management**: Simple session token stored in HTTP-only cookie

## API Endpoints

### Authentication

#### POST `/api/auth/send-code`
Send a magic code to user's email.

```javascript
// Request
{
  "email": "user@example.com"
}

// Response
{
  "success": true,
  "message": "Magic code sent to your email",
  "debug_code": "123456" // Only in development
}
```

#### POST `/api/auth/verify-code`
Verify the magic code and authenticate user.

```javascript
// Request
{
  "email": "user@example.com",
  "code": "123456"
}

// Response
{
  "success": true,
  "message": "Authentication successful",
  "user": {
    "id": "user-uuid",
    "email": "user@example.com",
    "created_at": "2024-01-01T00:00:00Z"
  },
  "session": {
    "token": "session-uuid",
    "userId": "user-uuid",
    "email": "user@example.com",
    "expiresAt": "2024-01-08T00:00:00Z"
  }
}
```

#### POST `/api/auth/logout`
Clear user session.

```javascript
// Response
{
  "success": true,
  "message": "Logged out successfully"
}
```

### Products

#### GET `/api/products`
Get paginated products list.

```javascript
// Query Parameters
// ?limit=50&offset=0

// Response
{
  "success": true,
  "products": [
    {
      "id": "product-uuid",
      "name": "Dark Chocolate Bar",
      "description": "Rich 70% dark chocolate",
      "price": 12.99,
      "image": "chocolate-bar.jpg",
      "category": "bars",
      "publish": "published",
      "pos": 1,
      "createdat": "2024-01-01T00:00:00Z",
      "updatedat": "2024-01-01T00:00:00Z"
    }
  ],
  "pagination": {
    "total": 25,
    "limit": 50,
    "offset": 0,
    "hasMore": false
  }
}
```

## Frontend Integration

### Using the Auth Component

```typescript
import AuthComponent from '../components/AuthComponent.tsx';

// In your Astro component
<AuthComponent client:load />
```

### Direct InstantDB Usage (Client-side)

```typescript
import { init } from '@instantdb/react';

const db = init({
  appId: 'your-app-id'
});

// Query products in real-time
function ProductsList() {
  const { isLoading, error, data } = db.useQuery({
    products: {
      $: {
        where: { publish: 'published' },
        order: { pos: 'asc' }
      }
    }
  });

  if (isLoading) return <div>Loading...</div>;
  if (error) return <div>Error: {error.message}</div>;

  return (
    <div>
      {data.products.map(product => (
        <div key={product.id}>
          <h3>{product.name}</h3>
          <p>${product.price}</p>
        </div>
      ))}
    </div>
  );
}
```

## Data Migration

If you're migrating from Turso, you'll need to:

1. Export your existing products data from Turso
2. Transform the data to match InstantDB's format
3. Import the data using InstantDB's transact API:

```typescript
// Example migration script
const products = [/* your products data */];

await db.transact(
  products.map(product => ({
    products: {
      [product.id]: {
        id: product.id,
        name: product.name,
        description: product.description,
        price: product.price,
        image: product.image,
        category: product.category,
        publish: product.publish,
        pos: product.pos,
        createdat: product.createdat,
        updatedat: product.updatedat,
      }
    }
  }))
);
```

## Security Considerations

1. **Magic Codes**: Codes expire after 10 minutes and can only be used once
2. **Session Management**: Sessions expire after 7 days
3. **Environment Variables**: Keep your `INSTANT_APP_ID` secure
4. **HTTPS**: Always use HTTPS in production for secure cookie transmission

## Production Deployment

### Environment Variables

Set these in your production environment:

```bash
INSTANT_APP_ID=your_production_app_id
```

### Email Integration

For production, integrate with an email service:

1. Replace the debug code logging in `send-code.ts`
2. Add email service (SendGrid, AWS SES, etc.)
3. Send the magic code via email instead of console.log

### Rate Limiting

Consider adding rate limiting to the auth endpoints to prevent abuse:

```typescript
// Example rate limiting middleware
const rateLimiter = new Map();

export function checkRateLimit(email: string) {
  const now = Date.now();
  const windowMs = 15 * 60 * 1000; // 15 minutes
  const maxAttempts = 5;

  const userAttempts = rateLimiter.get(email) || [];
  const recentAttempts = userAttempts.filter(time => now - time < windowMs);

  if (recentAttempts.length >= maxAttempts) {
    throw new Error('Too many attempts. Please try again later.');
  }

  recentAttempts.push(now);
  rateLimiter.set(email, recentAttempts);
}
```

## Troubleshooting

### Common Issues

1. **"INSTANT_APP_ID is required"**: Make sure your environment variable is set correctly
2. **"Failed to send code"**: Check your InstantDB connection and app permissions
3. **"Invalid or expired code"**: Codes expire after 10 minutes and can only be used once

### Debug Mode

Enable debug logging by setting:

```bash
DEBUG=instant*
```

### Testing

Run the test suite:

```bash
npm test
```

## Further Reading

- [InstantDB Documentation](https://www.instantdb.com/docs)
- [InstantDB React Hooks](https://www.instantdb.com/docs/react)
- [InstantDB Query Language](https://www.instantdb.com/docs/instaql)

## Support

For InstantDB-specific issues, check:
- [InstantDB Discord](https://discord.gg/instantdb)
- [InstantDB GitHub](https://github.com/instantdb/instant)
- [InstantDB Documentation](https://www.instantdb.com/docs)