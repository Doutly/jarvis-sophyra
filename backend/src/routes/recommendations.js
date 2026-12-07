import { Router } from 'express';
import { z } from 'zod';
import { pool } from '../db/pool.js';

const router = Router();

const recommendationSchema = z.object({
  department: z.string().min(2).max(40),
  title: z.string().min(3).max(180),
  summary: z.string().min(5).max(3000),
  rationale: z.string().max(3000).optional(),
  impact: z.string().max(1000).optional(),
  riskLevel: z.enum(['low', 'medium', 'high', 'critical']).default('low'),
  proposedActions: z.array(z.record(z.any())).default([])
});

router.get('/', async (_req, res, next) => {
  try {
    const result = await pool.query(
      'SELECT id, department, title, summary, rationale, impact, risk_level, status, created_at FROM recommendations ORDER BY created_at DESC LIMIT 100'
    );
    res.json({ recommendations: result.rows });
  } catch (error) {
    next(error);
  }
});

router.post('/', async (req, res, next) => {
  try {
    const parsed = recommendationSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: 'Invalid request', details: parsed.error.flatten() });

    const item = parsed.data;
    const result = await pool.query(
      `INSERT INTO recommendations
       (department, title, summary, rationale, impact, risk_level, proposed_actions)
       VALUES ($1, $2, $3, $4, $5, $6, $7::jsonb)
       RETURNING *`,
      [item.department, item.title, item.summary, item.rationale || null, item.impact || null,
       item.riskLevel, JSON.stringify(item.proposedActions)]
    );

    res.status(201).json({ recommendation: result.rows[0] });
  } catch (error) {
    next(error);
  }
});

export default router;
