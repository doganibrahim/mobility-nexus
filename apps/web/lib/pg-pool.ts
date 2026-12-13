import { Pool } from 'pg';

declare global {
  // eslint-disable-next-line no-var
  var __emSharedPgPool: Pool | undefined;
  // eslint-disable-next-line no-var
  var __emStateTableReady: boolean | undefined;
}

/**
 * Returns a shared singleton PostgreSQL connection pool when DATABASE_URL is configured.
 * Returns null in local/test environments where DATABASE_URL is intentionally unset.
 */
export async function getSharedPgPool(): Promise<Pool | null> {
  const connectionString = (process.env.DATABASE_URL || '').trim();
  if (!connectionString) {
    return null;
  }

  if (globalThis.__emSharedPgPool) {
    return globalThis.__emSharedPgPool;
  }

  try {
    const isSsl =
      process.env.DATABASE_SSL === 'true' ||
      connectionString.includes('sslmode=require') ||
      connectionString.includes('railway') ||
      connectionString.includes('rlwy.net');

    const pool = new Pool({
      connectionString,
      ssl: isSsl ? { rejectUnauthorized: false } : undefined,
      max: 8,
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 5000,
    });

    pool.on('error', (err) => {
      console.error('[PostgreSQL Pool Error]', err.message);
    });

    globalThis.__emSharedPgPool = pool;
    return pool;
  } catch (err: any) {
    console.error('[PostgreSQL Init Error]', err?.message || err);
    return null;
  }
}

async function ensureWebStateTable(pool: Pool): Promise<boolean> {
  if (globalThis.__emStateTableReady) return true;
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS web_state_store (
        store_key TEXT PRIMARY KEY,
        payload JSONB NOT NULL,
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `);
    globalThis.__emStateTableReady = true;
    return true;
  } catch (err: any) {
    console.error('[PostgreSQL web_state_store Init Error]', err?.message || err);
    return false;
  }
}

/**
 * Reads a persisted JSONB state document from PostgreSQL when DATABASE_URL is active.
 * Returns { found: false } if Postgres is unavailable or the key has not been written yet.
 */
export async function loadWebStateFromPg<T>(
  storeKey: string,
): Promise<{ connected: boolean; found: boolean; data?: T }> {
  const pool = await getSharedPgPool();
  if (!pool) return { connected: false, found: false };

  const ready = await ensureWebStateTable(pool);
  if (!ready) return { connected: false, found: false };

  try {
    const res = await pool.query<{ payload: T }>(
      'SELECT payload FROM web_state_store WHERE store_key = $1 LIMIT 1',
      [storeKey],
    );
    if (res.rows.length > 0) {
      return { connected: true, found: true, data: res.rows[0].payload };
    }
    return { connected: true, found: false };
  } catch (err: any) {
    console.error(`[PostgreSQL Read Error:${storeKey}]`, err?.message || err);
    return { connected: false, found: false };
  }
}

/**
 * Persists a JSONB state document into PostgreSQL atomically.
 * Returns true if persisted to PostgreSQL, false if Postgres is unavailable.
 */
export async function saveWebStateToPg<T>(storeKey: string, payload: T): Promise<boolean> {
  const pool = await getSharedPgPool();
  if (!pool) return false;

  const ready = await ensureWebStateTable(pool);
  if (!ready) return false;

  try {
    await pool.query(
      `INSERT INTO web_state_store (store_key, payload, updated_at)
       VALUES ($1, $2::jsonb, NOW())
       ON CONFLICT (store_key)
       DO UPDATE SET payload = EXCLUDED.payload, updated_at = NOW()`,
      [storeKey, JSON.stringify(payload)],
    );
    return true;
  } catch (err: any) {
    console.error(`[PostgreSQL Write Error:${storeKey}]`, err?.message || err);
    return false;
  }
}
