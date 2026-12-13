#!/usr/bin/env node
/**
 * Idempotent PostgreSQL SQL migration runner for packages/database/migrations/*.sql.
 * Usage:
 *   pnpm db:migrate
 *   node scripts/run-migrations.mjs --dry-run
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createRequire } from 'module';

const require = createRequire(import.meta.url);
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const repoRoot = path.resolve(__dirname, '..');
const migrationsDir = path.join(repoRoot, 'packages', 'database', 'migrations');

const dryRun = process.argv.includes('--dry-run');

function loadEnvFileIfPresent(filePath) {
  if (!fs.existsSync(filePath)) return;
  const lines = fs.readFileSync(filePath, 'utf8').split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eqIdx = trimmed.indexOf('=');
    if (eqIdx === -1) continue;
    const key = trimmed.slice(0, eqIdx).trim();
    const val = trimmed.slice(eqIdx + 1).trim().replace(/^["']|["']$/g, '');
    if (key && !(key in process.env)) {
      process.env[key] = val;
    }
  }
}

loadEnvFileIfPresent(path.join(repoRoot, '.env'));

const migrationFiles = fs
  .readdirSync(migrationsDir)
  .filter((f) => f.endsWith('.sql'))
  .sort();

if (dryRun) {
  console.log(`[db:migrate --dry-run] Found ${migrationFiles.length} SQL migration files:`);
  for (const f of migrationFiles) {
    console.log(`  - ${f}`);
  }
  process.exit(0);
}

const connectionString = (process.env.DATABASE_URL || '').trim();
if (!connectionString) {
  console.error('[db:migrate] ERROR: DATABASE_URL environment variable is required.');
  process.exit(1);
}

// Resolve pg from apps/api or apps/web node_modules
let Pool;
try {
  ({ Pool } = require(path.join(repoRoot, 'apps', 'api', 'node_modules', 'pg')));
} catch {
  ({ Pool } = require(path.join(repoRoot, 'apps', 'web', 'node_modules', 'pg')));
}

const isSsl =
  process.env.DATABASE_SSL === 'true' ||
  connectionString.includes('sslmode=require') ||
  connectionString.includes('railway') ||
  connectionString.includes('rlwy.net');

const pool = new Pool({
  connectionString,
  ssl: isSsl ? { rejectUnauthorized: false } : undefined,
  connectionTimeoutMillis: 10000,
});

const MIGRATION_ADVISORY_LOCK_ID = 842910472;
const ALREADY_EXISTS_PG_CODES = new Set(['42P07', '42710', '42701']);

async function run() {
  const client = await pool.connect();
  let lockAcquired = false;
  try {
    await client.query('SELECT pg_advisory_lock($1)', [MIGRATION_ADVISORY_LOCK_ID]);
    lockAcquired = true;

    await client.query(`
      CREATE TABLE IF NOT EXISTS schema_migrations (
        filename TEXT PRIMARY KEY,
        applied_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `);

    const appliedRes = await client.query('SELECT filename FROM schema_migrations');
    const applied = new Set(appliedRes.rows.map((r) => r.filename));

    let appliedCount = 0;
    for (const filename of migrationFiles) {
      if (applied.has(filename)) {
        console.log(`[skip] ${filename} (already applied)`);
        continue;
      }

      const sql = fs.readFileSync(path.join(migrationsDir, filename), 'utf8');
      console.log(`[apply] ${filename}...`);
      await client.query('BEGIN');
      try {
        await client.query(sql);
        await client.query(
          'INSERT INTO schema_migrations (filename) VALUES ($1) ON CONFLICT (filename) DO NOTHING',
          [filename],
        );
        await client.query('COMMIT');
        appliedCount++;
        console.log(`[ok] ${filename}`);
      } catch (err) {
        await client.query('ROLLBACK');
        if (err?.code && ALREADY_EXISTS_PG_CODES.has(err.code)) {
          console.warn(`[warn] ${filename} objects already exist (${err.code}); marking applied.`);
          await client.query(
            'INSERT INTO schema_migrations (filename) VALUES ($1) ON CONFLICT (filename) DO NOTHING',
            [filename],
          );
          appliedCount++;
        } else {
          console.error(`[fail] ${filename}: ${err.message}`);
          throw err;
        }
      }
    }

    console.log(`[db:migrate] Complete. Applied ${appliedCount} new migration(s); total ${migrationFiles.length}.`);
  } finally {
    if (lockAcquired) {
      await client.query('SELECT pg_advisory_unlock($1)', [MIGRATION_ADVISORY_LOCK_ID]).catch(() => {});
    }
    client.release();
    await pool.end();
  }
}

run().catch((err) => {
  console.error('[db:migrate] Aborted:', err.message);
  process.exit(1);
});
