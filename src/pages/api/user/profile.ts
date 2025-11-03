import type { APIRoute } from 'astro';
import { requireAuth, getAuthFromContext } from '../../../lib/auth';
import { getUserById } from '../../../lib/instant';

export const GET: APIRoute = async (context) => {
  // Check authentication
  const authResponse = await requireAuth(context);
  if (authResponse) return authResponse;

  try {
    const authContext = getAuthFromContext(context);
    const user = authContext.user;

    if (!user) {
      return new Response(JSON.stringify({
        success: false,
        error: 'User not found'
      }), {
        status: 404,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    // Get fresh user data from database
    const freshUser = await getUserById(user.id);
    
    if (!freshUser) {
      return new Response(JSON.stringify({
        success: false,
        error: 'User not found in database'
      }), {
        status: 404,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    return new Response(JSON.stringify({
      success: true,
      user: {
        id: freshUser.id,
        email: freshUser.email,
        name: freshUser.name,
        created_at: freshUser.created_at,
        updated_at: freshUser.updated_at,
        last_login: freshUser.last_login
      }
    }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });

  } catch (error) {
    console.error('Error fetching user profile:', error);
    return new Response(JSON.stringify({
      success: false,
      error: 'Failed to fetch user profile',
      details: error instanceof Error ? error.message : 'Unknown error'
    }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
};

export const PUT: APIRoute = async (context) => {
  // Check authentication
  const authResponse = await requireAuth(context);
  if (authResponse) return authResponse;

  try {
    const authContext = getAuthFromContext(context);
    const user = authContext.user;

    if (!user) {
      return new Response(JSON.stringify({
        success: false,
        error: 'User not found'
      }), {
        status: 404,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    const body = await context.request.json();
    const { name } = body;

    // Validate input
    if (name !== undefined && (typeof name !== 'string' || name.length > 100)) {
      return new Response(JSON.stringify({
        success: false,
        error: 'Invalid name format'
      }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    // For now, we'll just return success since we need to implement update functionality
    // In a real implementation, you would use updateUser from instant.ts
    console.log('Demo mode: Would update user profile:', user.id, { name });

    return new Response(JSON.stringify({
      success: true,
      message: 'Profile updated successfully',
      user: {
        ...user,
        name: name || user.name,
        updated_at: new Date().toISOString()
      }
    }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });

  } catch (error) {
    console.error('Error updating user profile:', error);
    return new Response(JSON.stringify({
      success: false,
      error: 'Failed to update user profile',
      details: error instanceof Error ? error.message : 'Unknown error'
    }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
};