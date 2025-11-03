import type { APIRoute } from 'astro';
import { createAuthCode, getUserByEmail, createUser } from '../../../lib/instant';

export const POST: APIRoute = async ({ request }) => {
  try {
    const body = await request.json();
    const { email } = body;

    if (!email || typeof email !== 'string') {
      return new Response(JSON.stringify({
        success: false,
        error: 'Email is required'
      }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return new Response(JSON.stringify({
        success: false,
        error: 'Invalid email format'
      }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    // Check if user exists, if not create one
    let user = await getUserByEmail(email);
    if (!user) {
      user = await createUser(email);
    }

    // Create auth code
    const authCode = await createAuthCode(email);

    // In production, you would send this code via email service
    // For development/demo, we'll log it and return it
    console.log(`Magic code for ${email}: ${authCode.code}`);

    // TODO: Integrate with email service (SendGrid, AWS SES, etc.)
    // await sendMagicCodeEmail(email, authCode.code);

    return new Response(JSON.stringify({
      success: true,
      message: 'Magic code sent to your email',
      // Remove debug_code in production after email integration
      debug_code: authCode.code
    }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });

  } catch (error) {
    console.error('Error sending magic code:', error);
    return new Response(JSON.stringify({
      success: false,
      error: 'Failed to send magic code',
      details: error instanceof Error ? error.message : 'Unknown error'
    }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
};