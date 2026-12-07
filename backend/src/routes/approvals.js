import { Router } from 'express';
import { createHash } from 'node:crypto';
import { pool } from '../db/pool.js';

const router = Router();

router.get('/', async (_req, res, next) => {
  try {
    const result = await pool.query(
      'SELECT * FROM approval_requests ORDER BY created_at DESC LIMIT 100'
    );
    res.json({ approvals: result.rows });
  } catch (error) {
    next(error);
  }
});

// This endpoint records approval only. It intentionally does not execute an action.
router.post('/:id/approve', async (req, res, next) => {
  try {
    const result = await pool.query(
      `UPDATE approval_requests
       SET status = 'approved', reviewed_by = 'local-founder', reviewed_at = NOW()
       WHERE id = $1 AND status = 'pending'
       RETURNING id, action_type, status, reviewed_at`,
      [req.params.id]
    );
    if (!result.rowCount) return res.status(404).json({ error: 'Pending approval not found' });

    await pool.query(
      `INSERT INTO audit_logs (actor, event_type, resource_type, resource_id, details)
       VALUES ($1, $2, $3, $4, $5::jsonb)`,
      ['local-founder', 'approval_recorded', 'approval_request', req.params.id, JSON.stringify({ note: 'Approval recorded; no external action was executed.' })]
    );

    res.json({ approval: result.rows[0], execution: 'not_performed' });
  } catch (error) {
    next(error);
  }
});

router.post('/:id/reject', async (req, res, next) => {
  try {
    const result = await pool.query(
      `UPDATE approval_requests
       SET status = 'rejected', reviewed_by = 'local-founder', reviewed_at = NOW()
       WHERE id = $1 AND status = 'pending'
       RETURNING id, status, reviewed_at`,
      [req.params.id]
    );
    if (!result.rowCount) return res.status(404).json({ error: 'Pending approval not found' });
    res.json({ approval: result.rows[0] });
  } catch (error) {
    next(error);
  }
});

export default router;
