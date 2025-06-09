import { drizzle } from 'drizzle-orm/libsql';
import { createClient } from '@libsql/client';

// Create the libSQL client
const client = createClient({
  url: import.meta.env.TURSO_DATABASE_URL || 'file:local.db',
  authToken: import.meta.env.TURSO_AUTH_TOKEN,
});

// Create the Drizzle database instance
export const db = drizzle(client);
