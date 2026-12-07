import { Router } from 'express';
import { pool } from '../db/pool.js';

const router = Router();

router.get('/', async (_req, res, next) => {
  try {
    const [conversations, recommendations, approvals] = await Promise.all([
      pool.query('SELECT COUNT(*)::int AS count FROM conversations'),
      pool.query("SELECT COUNT(*)::int AS count FROM recommendations WHERE status = 'proposed'"),
      pool.query("SELECT COUNT(*)::int AS count FROM approval_requests WHERE status = 'pending'")
    ]);

    res.json({
      company: 'Sophyra',
      metrics: {
        conversations: conversations.rows[0].count,
        openRecommendations: recommendations.rows[0].count,
        pendingApprovals: approvals.rows[0].count
      },
      note: 'Business KPIs are not connected yet. No revenue, customer or operational metrics are being fabricated.'
    });
  } catch (error) {
    next(error);
  }
});

export default router;
