# Turso Database Setup Guide

This project is configured to use Turso (libSQL) as the database with Drizzle ORM.

## Quick Start

### 1. Create a Turso Database

1. Sign up at [Turso](https://app.turso.tech/)
2. Create a new database
3. Get your database URL and auth token

### 2. Environment Setup

1. Copy the environment template:
   ```bash
   cp .env.example .env
   ```

2. Update `.env` with your Turso credentials:
   ```env
   TURSO_DATABASE_URL=libsql://your-database-name.turso.io
   TURSO_AUTH_TOKEN=your-auth-token-here
   ```

### 3. Database Schema

Push the schema to your database:
```bash
npm run db:push
```

### 4. Development

Start the development server:
```bash
npm run dev
```

## Available Scripts

- `npm run db:generate` - Generate migration files
- `npm run db:migrate` - Run migrations
- `npm run db:push` - Push schema changes directly (good for development)
- `npm run db:studio` - Open Drizzle Studio (database GUI)

## Local Development

For local development, you can use a local SQLite file by setting:
```env
TURSO_DATABASE_URL=file:local.db
```

## Database Schema

The project includes example tables:
- `users` - User accounts
- `posts` - Blog posts with author references

See `src/lib/schema.ts` for the full schema definition.

## Usage Examples

Database queries are available in `src/lib/queries.ts`. Example usage:

```typescript
import { createUser, getAllUsers } from '../lib/queries';

// Create a user
const newUser = await createUser({
  name: 'John Doe',
  email: 'john@example.com'
});

// Get all users
const users = await getAllUsers();
```
