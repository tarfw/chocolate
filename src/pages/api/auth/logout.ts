import type { APIRoute } from 'astro';
import { deleteSession } from '../../../lib/instant';

export const POST: APIRoute = async ({ request }) => {
  try {
    // Get session token from cookie
    const cookieHeader = request.headers.get('cookie');
    let sessionToken = null;
    
    if (cookieHeader) {
      const cookies = cookieHeader.split(';').map(c => c.trim());
      const sessionCookie = cookies.find(c => c.startsWith('session_token='));
      if (sessionCookie) {
        sessionToken = sessionCookie.split('=')[1];
      }
    }

    // Delete the session from the database if it exists
    if (sessionToken) {
      await deleteSession(sessionToken);
    }

    // Clear the session cookie
    const cookieOptions = [
      'session_token=',
      'HttpOnly',
      'Secure', 
      'SameSite=Strict',
      'Max-Age=0',
      'Path=/'
    ].join('; ');

    return new Response(JSON.stringify({
      success: true,
      message: 'Logged out successfully'
    }), {
      status: 200,
      headers: { 
        'Content-Type': 'application/json',
        'Set-Cookie': cookieOptions
      }
    });

  } catch (error) {
    console.error('Error during logout:', error);
    return new Response(JSON.stringify({
      success: false,
      error: 'Failed to logout',
      details: error instanceof Error ? error.message : 'Unknown error'
    }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
};