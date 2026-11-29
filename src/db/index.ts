import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import * as schema from './schema.ts';

declare global {
  var _postgresPool: Pool | undefined;
}

export interface DatabaseConnectionInfo {
  mode: 'url' | 'host' | 'none';
  sourceEnvVar: string | null;
}

function isPlaceholderValue(value?: string): boolean {
  if (!value) return true;
  const trimmed = value.trim();
  return !trimmed || /^MY_/i.test(trimmed) || trimmed.toLowerCase().includes('example.neon.tech');
}

function cleanConnectionString(raw: string): string {
  let cleaned = raw.trim();
  if (/^psql\s+/i.test(cleaned)) {
    cleaned = cleaned.replace(/^psql\s+/i, '').trim();
  }
  cleaned = cleaned.replace(/^['"]|['"]$/g, '').trim();
  return cleaned;
}

function resolveDatabaseUrlFromEnv(): { url: string; envName: string } | null {
  const candidates = [
    'DATABASE_URL',
    'POSTGRES_URL',
    'NEON_DATABASE_URL',
    'POSTGRES_PRISMA_URL',
    'DATABASE_URL_UNPOOLED',
    'POSTGRES_URL_NON_POOLING',
  ] as const;

  for (const envName of candidates) {
    const raw = process.env[envName];
    if (!raw || isPlaceholderValue(raw)) continue;
    const cleaned = cleanConnectionString(raw);
    if (cleaned) {
      return { url: cleaned, envName };
    }
  }
  return null;
}

export function getDatabaseConnectionInfo(): DatabaseConnectionInfo {
  const sqlHost = process.env.SQL_HOST?.trim();
  const hasRealSqlHost = Boolean(sqlHost && !isPlaceholderValue(sqlHost));
  const urlMatch = resolveDatabaseUrlFromEnv();

  if (!hasRealSqlHost && urlMatch) {
    return { mode: 'url', sourceEnvVar: urlMatch.envName };
  }
  if (hasRealSqlHost) {
    return { mode: 'host', sourceEnvVar: 'SQL_HOST' };
  }
  return { mode: 'none', sourceEnvVar: null };
}

function normalizeUrlForPgPool(rawUrl: string): { connectionString: string; useSsl: boolean } {
  const lower = rawUrl.toLowerCase();
  const shouldUseSsl =
    process.env.SQL_SSL === 'true' ||
    lower.includes('sslmode=require') ||
    lower.includes('sslmode=verify') ||
    lower.includes('neon.tech') ||
    lower.includes('supabase.co');

  try {
    const parsed = new URL(rawUrl);
    // Strip channel_binding and sslmode from query string so pg's explicit ssl config works reliably with Neon poolers
    parsed.searchParams.delete('channel_binding');
    if (shouldUseSsl) {
      parsed.searchParams.delete('sslmode');
    }
    return { connectionString: parsed.toString(), useSsl: shouldUseSsl };
  } catch {
    return { connectionString: rawUrl, useSsl: shouldUseSsl };
  }
}

export const createPool = () => {
  if (!global._postgresPool) {
    const sqlHost = process.env.SQL_HOST?.trim();
    const hasRealSqlHost = Boolean(sqlHost && !isPlaceholderValue(sqlHost));
    const urlMatch = resolveDatabaseUrlFromEnv();

    if (!hasRealSqlHost && urlMatch) {
      const { connectionString, useSsl } = normalizeUrlForPgPool(urlMatch.url);
      global._postgresPool = new Pool({
        connectionString,
        ssl: useSsl ? { rejectUnauthorized: false } : undefined,
        max: 5,
        idleTimeoutMillis: 10000,
        connectionTimeoutMillis: 15000,
      });
    } else {
      const useSsl = process.env.SQL_SSL === 'true';
      global._postgresPool = new Pool({
        host: hasRealSqlHost ? sqlHost : undefined,
        port: process.env.SQL_PORT ? Number(process.env.SQL_PORT) : undefined,
        user: process.env.SQL_USER,
        password: process.env.SQL_PASSWORD,
        database: process.env.SQL_DB_NAME,
        ssl: useSsl ? { rejectUnauthorized: false } : undefined,
        max: 10,
        connectionTimeoutMillis: 15000,
      });
    }

    global._postgresPool.on('error', (err) => {
      console.error('Unexpected error on idle SQL pool client:', err);
    });
  }
  return global._postgresPool;
};

export const pool = createPool();
export const db = drizzle(pool, { schema });
