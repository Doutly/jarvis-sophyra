import { Router } from 'express';
import { z } from 'zod';
import { pool } from '../db/pool.js';
import { generateJarvisReply } from '../services/ai.js';
import { agents } from '../agents/registry.js';

const router = Router();

const chatSchema = z.object({
  message: z.string().trim().min(1).max(6000),
  conversationId: z.string().uuid().nullable().optional(),
  department: z.string().optional().default('strategy')
});

router.post('/', async (req, res, next) => {
  try {
    const parsed = chatSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Invalid request', details: parsed.error.flatten() });
    }

    const { message, conversationId, department } = parsed.data;
    const selectedDepartment = agents.some((agent) => agent.department === department)
      ? department
      : 'strategy';

    let conversation;
    if (conversationId) {
      const result = await pool.query(
        'SELECT id FROM conversations WHERE id = $1',
        [conversationId]
      );
      if (!result.rowCount) return res.status(404).json({ error: 'Conversation not found' });
      conversation = result.rows[0];
    } else {
      const result = await pool.query(
        'INSERT INTO conversations (title) VALUES ($1) RETURNING id',
        [message.slice(0, 80)]
      );
      conversation = result.rows[0];
    }

    await pool.query(
      'INSERT INTO messages (conversation_id, role, content) VALUES ($1, $2, $3)',
      [conversation.id, 'user', message]
    );

    const reply = await generateJarvisReply({ message, department: selectedDepartment });

    await pool.query(
      'INSERT INTO messages (conversation_id, role, content) VALUES ($1, $2, $3)',
      [conversation.id, 'assistant', reply.text]
    );
    await pool.query(
      'UPDATE conversations SET updated_at = NOW() WHERE id = $1',
      [conversation.id]
    );

    res.json({
      conversationId: conversation.id,
      department: selectedDepartment,
      reply: reply.text,
      mode: process.env.OPENAI_API_KEY ? 'live' : 'demo'
    });
  } catch (error) {
    next(error);
  }
});

export default router;
