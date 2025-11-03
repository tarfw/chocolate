import type { APIContext } from 'astro';
import { getSessionByToken, getUserById, cleanupExpiredSessions } from './instant';
import type { User, UserSession } from './instant';

export interface AuthUser {
  id: string;
  email: string;
  name?: string;
  created_at: string;
  last_login?: string;
}

export interface AuthContext {
  user: AuthUser | null;
  session: UserSession | null;
  isAuthenticated: boolean;
}

/**
 * Get authentication context from request cookies
 */
export async function getAuthContext(request: Request): Promise<AuthContext> {
  const cookieHeader = request.headers.get('cookie');
  let sessionToken = null;
  
  if (cookieHeader) {
    const cookies = cookieHeader.split(';').map(c => c.trim());
    const sessionCookie = cookies.find(c => c.startsWith('session_token='));
    if (sessionCookie) {
      sessionToken = sessionCookie.split('=')[1];
    }
  }

  if (!sessionToken) {
    return {
      user: null,
      session: null,
      isAuthenticated: false
    };
  }

  try {
    const session = await getSessionByToken(sessionToken);
    if (!session) {
      return {
        user: null,
        session: null,
        isAuthenticated: false
      };
    }

    const user = await getUserById(session.user_id);
    if (!user) {
      return {
        user: null,
        session: null,
        isAuthenticated: false
      };
    }

    return {
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        created_at: user.created_at,
        last_login: user.last_login
      },
      session,
      isAuthenticated: true
    };
  } catch (error) {
    console.error('Error getting auth context:', error);
    return {
      user: null,
      session: null,
      isAuthenticated: false
    };
  }
}

/**
 * Middleware function to require authentication
 */
export async function requireAuth(context: APIContext): Promise<Response | null> {
  const authContext = await getAuthContext(context.request);
  
  if (!authContext.isAuthenticated) {
    return new Response(JSON.stringify({
      success: false,
      error: 'Authentication required',
      code: 'UNAUTHORIZED'
    }), {
      status: 401,
      headers: { 'Content-Type': 'application/json' }
    });
  }

  // Add auth context to the request for later use
  (context.request as any).authContext = authContext;
  return null; // Continue processing
}

/**
 * Get authentication context from Astro context
 */
export function getAuthFromContext(context: APIContext): AuthContext {
  return (context.request as any).authContext || {
    user: null,
    session: null,
    isAuthenticated: false
  };
}

/**
 * Helper function to extract session token from cookies
 */
export function getSessionTokenFromCookies(cookieHeader: string | null): string | null {
  if (!cookieHeader) return null;
  
  const cookies = cookieHeader.split(';').map(c => c.trim());
  const sessionCookie = cookies.find(c => c.startsWith('session_token='));
  return sessionCookie ? sessionCookie.split('=')[1] : null;
}

/**
 * Create authentication response headers with session cookie
 */
export function createAuthCookie(sessionToken: string, maxAge = 7 * 24 * 60 * 60): string {
  return [
    `session_token=${sessionToken}`,
    'HttpOnly',
    'Secure',
    'SameSite=Strict',
    `Max-Age=${maxAge}`,
    'Path=/'
  ].join('; ');
}

/**
 * Create logout response headers to clear session cookie
 */
export function createLogoutCookie(): string {
  return [
    'session_token=',
    'HttpOnly',
    'Secure',
    'SameSite=Strict',
    'Max-Age=0',
    'Path=/'
  ].join('; ');
}

/**
 * Periodic cleanup of expired sessions (call this from a cron job or background task)
 */
export async function cleanupSessions(): Promise<void> {
  try {
    await cleanupExpiredSessions();
    console.log('Session cleanup completed');
  } catch (error) {
    console.error('Error during session cleanup:', error);
  }
}

/**
 * Check if user has specific permissions (extensible for future use)
 */
export function hasPermission(user: AuthUser | null, permission: string): boolean {
  if (!user) return false;
  
  // For now, all authenticated users have basic permissions
  // This can be extended with role-based access control
  switch (permission) {
    case 'view_products':
    case 'create_orders':
      return true;
    case 'admin_access':
      // Add admin role check here in the future
      return false;
    default:
      return false;
  }
}

/**
 * Middleware for role-based access control
 */
export async function requirePermission(context: APIContext, permission: string): Promise<Response | null> {
  const authResponse = await requireAuth(context);
  if (authResponse) return authResponse;

  const authContext = getAuthFromContext(context);
  
  if (!hasPermission(authContext.user, permission)) {
    return new Response(JSON.stringify({
      success: false,
      error: 'Insufficient permissions',
      code: 'FORBIDDEN'
    }), {
      status: 403,
      headers: { 'Content-Type': 'application/json' }
    });
  }

  return null; // Continue processing
}