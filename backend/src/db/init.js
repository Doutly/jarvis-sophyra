import fs from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
import { pool } from './pool.js';

const here = dirname(fileURLToPath(import.meta.url));
const schema = await fs.readFile(resolve(here, 'schema.sql'), 'utf8');

try {
  await pool.query(schema);
  console.log('JARVIS database schema initialized.');
} catch (error) {
  console.error('Database initialization failed:', error.message);
  process.exitCode = 1;
} finally {
  await pool.end();
}
