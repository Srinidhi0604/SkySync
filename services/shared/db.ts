import { Pool } from 'pg';

const pool = new Pool({ connectionString: process.env.DATABASE_URL || 'postgres://postgres:postgres@localhost:5432/cargos' });

export const getPool = () => pool;
export const query = (text: string, params?: any[]) => pool.query(text, params);



