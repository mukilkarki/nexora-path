import { defineConfig } from 'drizzle-kit';
import * as dotenv from 'dotenv';

dotenv.config();

function isPlaceholder(value?: string): boolean {
  if (!value) return true;
  const trimmed = value.trim();
  return !trimmed || /^MY_/i.test(trimmed) || trimmed.toLowerCase().includes('example.neon.tech');
}

function cleanUrl(raw?: string): string | undefined {
  if (!raw || isPlaceholder(raw)) return undefined;
  return raw
    .trim()
    .replace(/^psql\s+/i, '')
    .trim()
    .replace(/^['"]|['"]$/g, '')
    .trim();
}

const rawSqlHost = process.env.SQL_HOST?.trim();
const sqlHost = rawSqlHost && !isPlaceholder(rawSqlHost) ? rawSqlHost : undefined;
const sqlDbName = process.env.SQL_DB_NAME;
const user = process.env.SQL_ADMIN_USER || process.env.SQL_USER;
const password = process.env.SQL_ADMIN_PASSWORD || process.env.SQL_PASSWORD;
const databaseUrl =
  cleanUrl(process.env.DATABASE_URL_UNPOOLED) ||
  cleanUrl(process.env.POSTGRES_URL_NON_POOLING) ||
  cleanUrl(process.env.DATABASE_URL) ||
  cleanUrl(process.env.POSTGRES_URL) ||
  cleanUrl(process.env.NEON_DATABASE_URL);

const dbCredentials =
  !sqlHost && databaseUrl
    ? { url: databaseUrl }
    : (() => {
        if (!sqlHost) {
          throw new Error('Set DATABASE_URL (or POSTGRES_URL from Neon) or SQL_HOST in environment variables.');
        }
        if (!sqlDbName) {
          throw new Error('SQL_DB_NAME must be set in environment variables.');
        }
        if (!user) {
          throw new Error('SQL_ADMIN_USER (or SQL_USER) must be set in environment variables.');
        }
        if (!password) {
          throw new Error('SQL_ADMIN_PASSWORD (or SQL_PASSWORD) must be set in environment variables.');
        }
        return {
          host: sqlHost,
          port: process.env.SQL_PORT ? Number(process.env.SQL_PORT) : undefined,
          user,
          password,
          database: sqlDbName,
          ssl: process.env.SQL_SSL === 'true' ? { rejectUnauthorized: false } : false,
        };
      })();

export default defineConfig({
  schema: './src/db/schema.ts',
  out: './drizzle',
  dialect: 'postgresql',
  schemaFilter: ['public'],
  dbCredentials,
  verbose: true,
});
