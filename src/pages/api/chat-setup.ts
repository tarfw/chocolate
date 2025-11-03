import type { APIRoute } from 'astro';
import { executeQuery } from '../../lib/turso';

export const POST: APIRoute = async ({ request }) => {
  try {
    // Check if tables exist
    const tablesResult = await executeQuery(`
      SELECT name FROM sqlite_master 
      WHERE type='table' AND name='chat_messages'
    `);

    if (tablesResult.rows.length === 0) {
      // Create chat_messages table
      await executeQuery(`
        CREATE TABLE chat_messages (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          conversation_id TEXT NOT NULL,
          role TEXT NOT NULL CHECK (role IN ('user', 'assistant', 'system')),
          content TEXT NOT NULL,
          timestamp TEXT NOT NULL,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
      `);

      // Create indexes
      await executeQuery(`
        CREATE INDEX idx_chat_messages_conversation_id 
        ON chat_messages(conversation_id, timestamp)
      `);

      await executeQuery(`
        CREATE INDEX idx_chat_messages_created_at 
        ON chat_messages(created_at)
      `);

      return new Response(JSON.stringify({
        success: true,
        message: 'Chat database tables created successfully'
      }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' }
      });
    } else {
      return new Response(JSON.stringify({
        success: true,
        message: 'Chat database tables already exist'
      }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' }
      });
    }

  } catch (error) {
    console.error('Database setup error:', error);
    
    return new Response(JSON.stringify({
      success: false,
      error: 'Failed to setup chat database',
      details: error instanceof Error ? error.message : 'Unknown error'
    }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
};

export const GET: APIRoute = async () => {
  try {
    // Check table status
    const tablesResult = await executeQuery(`
      SELECT name FROM sqlite_master 
      WHERE type='table' AND name='chat_messages'
    `);

    const tableExists = tablesResult.rows.length > 0;
    let messageCount = 0;

    if (tableExists) {
      const countResult = await executeQuery(`
        SELECT COUNT(*) as count FROM chat_messages
      `);
      messageCount = Number(countResult.rows[0]?.count) || 0;
    }

    return new Response(JSON.stringify({
      success: true,
      tableExists,
      messageCount,
      status: tableExists ? 'ready' : 'needs_setup'
    }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });

  } catch (error) {
    console.error('Database status check error:', error);
    
    return new Response(JSON.stringify({
      success: false,
      error: 'Failed to check database status',
      details: error instanceof Error ? error.message : 'Unknown error'
    }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
};