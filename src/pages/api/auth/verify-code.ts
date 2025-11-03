import type { APIRoute } from 'astro';
import { verifyAuthCode, getUserByEmail, updateUserLastLogin, createSession } from '../../../lib/instant';

export const POST: APIRoute = async ({ request }) => {
  try {
    const body = await request.json();
    const { email, code } = body;

    if (!email || !code) {
      return new Response(JSON.stringify({
        success: false,
        error: 'Email and code are required'
      }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    // Verify the auth code
    const isValid = await verifyAuthCode(email, code);

    if (!isValid) {
      return new Response(JSON.stringify({
        success: false,
        error: 'Invalid or expired code'
      }), {
        status: 401,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    // Get user data
    const user = await getUserByEmail(email);

    if (!user) {
      return new Response(JSON.stringify({
        success: false,
        error: 'User not found'
      }), {
        status: 404,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    // Update user's last login time
    await updateUserLastLogin(user.id);

    // Create a new session
    const session = await createSession(user.id);

    // Set secure session cookie
    const cookieOptions = [
      `session_token=${session.token}`,
      'HttpOnly',
      'Secure',
      'SameSite=Strict',
      `Max-Age=${7 * 24 * 60 * 60}`, // 7 days
      'Path=/'
    ].join('; ');

    return new Response(JSON.stringify({
      success: true,
      message: 'Authentication successful',
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        created_at: user.created_at
      },
      session: {
        expires_at: session.expires_at
      }
    }), {
      status: 200,
      headers: { 
        'Content-Type': 'application/json',
        'Set-Cookie': cookieOptions
      }
    });

  } catch (error) {
    console.error('Error verifying code:', error);
    return new Response(JSON.stringify({
      success: false,
      error: 'Failed to verify code',
      details: error instanceof Error ? error.message : 'Unknown error'
    }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
};