import { Router } from 'express';
import { pool } from '../db/pool.js';

const router = Router();

router.get('/', async (_req, res) => {
  let database = 'unavailable';
  try {
    await pool.query('SELECT 1');
    database = 'connected';
  } catch {
    // Keep health response useful even if database is down.
  }

  res.json({
    status: database === 'connected' ? 'ok' : 'degraded',
    service: 'jarvis-sophyra-api',
    database,
    timestamp: new Date().toISOString()
  });
});

export default router;
