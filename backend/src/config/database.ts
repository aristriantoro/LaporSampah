import { Pool, PoolClient, QueryResult, QueryResultRow } from 'pg';
import { env } from './env';

const isLocalDatabase =
  env.databaseUrl.includes('localhost') || env.databaseUrl.includes('127.0.0.1');

export const pool = new Pool({
  connectionString: env.databaseUrl,
  max: env.isVercel ? 3 : 20,
  idleTimeoutMillis: 30_000,
  connectionTimeoutMillis: 5_000,
  ssl: env.isProd && !isLocalDatabase ? { rejectUnauthorized: false } : undefined,
});

pool.on('error', (err) => {
  console.error('Unexpected PostgreSQL pool error:', err);
});

export async function query<T extends QueryResultRow = QueryResultRow>(
  text: string,
  params?: unknown[]
): Promise<QueryResult<T>> {
  return pool.query<T>(text, params);
}

export async function withTransaction<T>(fn: (client: PoolClient) => Promise<T>): Promise<T> {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const result = await fn(client);
    await client.query('COMMIT');
    return result;
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

export async function checkDatabaseHealth(): Promise<{
  connected: boolean;
  postgis: boolean;
  hasCityBoundary: boolean;
}> {
  const pgRes = await pool.query<{ postgis: string }>('SELECT PostGIS_Version() AS postgis');
  const cityRes = await pool.query<{ count: string }>(
    "SELECT COUNT(*)::text AS count FROM administrative_areas WHERE type = 'city'"
  );
  return {
    connected: true,
    postgis: Boolean(pgRes.rows[0]?.postgis),
    hasCityBoundary: Number(cityRes.rows[0]?.count || '0') > 0,
  };
}
