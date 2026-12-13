import {
  Injectable,
  OnModuleInit,
  OnModuleDestroy,
  Logger,
} from '@nestjs/common';
import { Pool, QueryResultRow } from 'pg';
import * as fs from 'fs';
import * as path from 'path';

const MIGRATION_ADVISORY_LOCK_ID = 842910472;
const ALREADY_EXISTS_PG_CODES = new Set(['42P07', '42710', '42701']);

@Injectable()
export class DatabaseService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(DatabaseService.name);
  private pool: Pool | null = null;
  public isConnected = false;
  public migrationsApplied = 0;
  public migrationsTotal = 0;

  async onModuleInit() {
    const connectionString =
      process.env.DATABASE_URL ||
      'postgresql://postgres:postgres@localhost:5433/mobility_nexus';

    try {
      const isSsl =
        process.env.DATABASE_SSL === 'true' ||
        connectionString.includes('sslmode=require') ||
        connectionString.includes('railway') ||
        connectionString.includes('rlwy.net');

      this.pool = new Pool({
        connectionString,
        ssl: isSsl ? { rejectUnauthorized: false } : undefined,
        max: 10,
        idleTimeoutMillis: 30000,
        connectionTimeoutMillis: 5000,
      });

      // Test connection
      const client = await this.pool.connect();
      client.release();
      this.isConnected = true;
      let targetDesc = 'PostgreSQL';
      try {
        const parsedUrl = new URL(connectionString);
        targetDesc = `${parsedUrl.hostname}:${parsedUrl.port || '5432'}${parsedUrl.pathname}`;
      } catch {}
      this.logger.log(`✅ PostgreSQL veritabanına başarıyla bağlanıldı (${targetDesc})`);

      if (process.env.AUTO_RUN_MIGRATIONS !== 'false') {
        await this.runPendingMigrations();
      }
    } catch (err: any) {
      this.isConnected = false;
      this.logger.warn(
        `⚠️ PostgreSQL bağlantısı kurulamadı: ${err.message}. Geliştirme modu in-memory yedekleme ile devam ediyor.`,
      );
    }
  }

  private resolveMigrationsDir(): string | null {
    const candidates = [
      path.resolve(process.cwd(), 'packages', 'database', 'migrations'),
      path.resolve(process.cwd(), '..', '..', 'packages', 'database', 'migrations'),
      path.resolve(__dirname, '..', '..', '..', '..', 'packages', 'database', 'migrations'),
      path.resolve(__dirname, '..', '..', '..', '..', '..', 'packages', 'database', 'migrations'),
    ];
    for (const dir of candidates) {
      if (fs.existsSync(dir)) return dir;
    }
    return null;
  }

  /**
   * Applies any unrecorded SQL migrations in packages/database/migrations/*.sql.
   * Uses a PostgreSQL advisory lock + schema_migrations table so subsequent startups
   * are a ~5ms no-op and concurrent replicas never race.
   */
  async runPendingMigrations(): Promise<void> {
    if (!this.pool || !this.isConnected) return;

    const migrationsDir = this.resolveMigrationsDir();
    if (!migrationsDir) {
      this.logger.warn('⚠️ SQL migrasyon dizini (packages/database/migrations) bulunamadı; otomatik migrasyon atlandı.');
      return;
    }

    const migrationFiles = fs
      .readdirSync(migrationsDir)
      .filter((f) => f.endsWith('.sql'))
      .sort();
    this.migrationsTotal = migrationFiles.length;

    if (migrationFiles.length === 0) return;

    const client = await this.pool.connect();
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

      const appliedRes = await client.query<{ filename: string }>(
        'SELECT filename FROM schema_migrations',
      );
      const applied = new Set(appliedRes.rows.map((r) => r.filename));

      const pending = migrationFiles.filter((f) => !applied.has(f));
      if (pending.length === 0) {
        this.logger.log(`✅ Veritabanı şeması güncel (${migrationFiles.length}/${migrationFiles.length} migrasyon uygulandı).`);
        return;
      }

      let newlyApplied = 0;
      for (const filename of pending) {
        const sql = fs.readFileSync(path.join(migrationsDir, filename), 'utf8');
        await client.query('BEGIN');
        try {
          await client.query(sql);
          await client.query(
            'INSERT INTO schema_migrations (filename) VALUES ($1) ON CONFLICT (filename) DO NOTHING',
            [filename],
          );
          await client.query('COMMIT');
          newlyApplied++;
          this.logger.log(`[Migration] Uygulandı: ${filename}`);
        } catch (err: any) {
          await client.query('ROLLBACK');
          if (err?.code && ALREADY_EXISTS_PG_CODES.has(err.code)) {
            this.logger.warn(
              `[Migration] ${filename} nesneleri zaten mevcut (${err.code}); uygulandı olarak kaydediliyor.`,
            );
            await client.query(
              'INSERT INTO schema_migrations (filename) VALUES ($1) ON CONFLICT (filename) DO NOTHING',
              [filename],
            );
            newlyApplied++;
          } else {
            this.logger.error(`[Migration] ${filename} başarısız oldu: ${err?.message || err}`);
            throw err;
          }
        }
      }

      this.migrationsApplied = newlyApplied;
      this.logger.log(
        `✅ Otomatik SQL migrasyonu tamamlandı: ${newlyApplied} yeni, toplam ${migrationFiles.length} migrasyon.`,
      );
    } catch (err: any) {
      this.logger.error(`⚠️ Otomatik migrasyon sırasında hata oluştu: ${err?.message || err}`);
    } finally {
      if (lockAcquired) {
        await client.query('SELECT pg_advisory_unlock($1)', [MIGRATION_ADVISORY_LOCK_ID]).catch(() => {});
      }
      client.release();
    }
  }

  async onModuleDestroy() {
    if (this.pool) {
      await this.pool.end().catch(() => {});
    }
  }

  async query<T extends QueryResultRow = any>(
    text: string,
    params?: any[],
  ): Promise<T[]> {
    if (!this.pool || !this.isConnected) {
      throw new Error('Veritabanı bağlı değil.');
    }
    const res = await this.pool.query<T>(text, params);
    return res.rows;
  }
}
