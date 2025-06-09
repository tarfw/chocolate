import { createClient } from '@libsql/client';

// Create the libSQL client for direct Turso access
export const tursoClient = createClient({
  url: import.meta.env.TURSO_DATABASE_URL || '',
  authToken: import.meta.env.TURSO_AUTH_TOKEN || '',
});

// Helper function to execute queries
export async function executeQuery(query: string, params?: any[]) {
  try {
    const result = await tursoClient.execute({
      sql: query,
      args: params || []
    });
    return result;
  } catch (error) {
    console.error('Database query error:', error);
    throw error;
  }
}

// Helper function to get products
export async function getProducts(limit = 50, offset = 0) {
  const query = `
    SELECT * FROM products
    ORDER BY pos, id
    LIMIT ? OFFSET ?
  `;
  return executeQuery(query, [limit, offset]);
}

// Helper function to get product by ID
export async function getProductById(id: number) {
  const query = 'SELECT * FROM products WHERE id = ?';
  return executeQuery(query, [id]);
}

// Helper function to get total product count
export async function getProductCount() {
  const query = 'SELECT COUNT(*) as total FROM products';
  return executeQuery(query);
}

// Helper function to get all products (including drafts)
export async function getAllProducts(limit = 100, offset = 0) {
  const query = `
    SELECT * FROM products
    ORDER BY createdat DESC, id DESC
    LIMIT ? OFFSET ?
  `;
  return executeQuery(query, [limit, offset]);
}

// Helper function to get published products only
export async function getPublishedProducts(limit = 50, offset = 0) {
  const query = `
    SELECT * FROM products
    WHERE publish != 'draft'
    ORDER BY pos, id
    LIMIT ? OFFSET ?
  `;
  return executeQuery(query, [limit, offset]);
}
