import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import * as schema from './schema';

const globalStore = globalThis as typeof globalThis & { __suapanPool?: Pool };

function getPool(): Pool {
  if (!globalStore.__suapanPool) {
    const connectionString = process.env.DATABASE_URL;
    if (!connectionString) {
      throw new Error('DATABASE_URL belum dikonfigurasi.');
    }
    globalStore.__suapanPool = new Pool({
      connectionString,
      max: 5,
      idleTimeoutMillis: 15_000,
      connectionTimeoutMillis: 10_000,
    });
  }
  return globalStore.__suapanPool;
}

export function getDb() {
  return drizzle(getPool(), { schema });
}
