import type { APIRoute } from 'astro';
import { executeQuery } from '../../lib/turso';

export const GET: APIRoute = async ({ url }) => {
  try {
    const searchParams = new URL(url).searchParams;
    const limit = parseInt(searchParams.get('limit') || '50');
    const offset = parseInt(searchParams.get('offset') || '0');

    // Fetch products with pagination
    const productsResult = await executeQuery(`
      SELECT * FROM products
      WHERE publish = 'published'
      ORDER BY pos, id
      LIMIT ? OFFSET ?
    `, [limit, offset]);

    // Get total count for pagination
    const countResult = await executeQuery("SELECT COUNT(*) as total FROM products WHERE publish = 'published'");
    const totalCount = countResult.rows[0]?.total || 0;
    
    return new Response(JSON.stringify({
      success: true,
      products: productsResult.rows,
      pagination: {
        total: totalCount,
        limit: limit,
        offset: offset,
        hasMore: (offset + limit) < Number(totalCount)
      }
    }, null, 2), {
      status: 200,
      headers: {
        'Content-Type': 'application/json',
      },
    });
  } catch (error) {
    console.error('Error fetching products:', error);
    return new Response(JSON.stringify({
      success: false,
      error: 'Failed to fetch products',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, null, 2), {
      status: 500,
      headers: {
        'Content-Type': 'application/json',
      },
    });
  }
};
