import Fastify from 'fastify';
import fetch from 'cross-fetch';
import { query } from '../../shared/db';
import { getRedis } from '../../shared/redis';
import { log } from '../../shared/logger';
import { publishEvent } from '../../shared/rabbit';
import { v4 as uuid } from 'uuid';

const redis = getRedis();
const server = Fastify({ logger: false });
const connectorUrlDefault = process.env.CONNECTOR_URL || 'http://localhost:3005';
const connectorMap: Record<string, string> = {
  ALPHA: process.env.CONNECTOR_ALPHA_URL || 'http://connector-alpha:3006',
  BRAVO: process.env.CONNECTOR_BRAVO_URL || 'http://connector-bravo:3007',
  CHARLIE: process.env.CONNECTOR_CHARLIE_URL || 'http://connector-charlie:3008'
};
const ttl = Number(process.env.RESERVATION_TTL_SECONDS || 300);
const retryCount = Number(process.env.CONNECTOR_RETRY_COUNT || 3);
let metrics = { bookings: 0 };

server.get('/healthz', async () => ({ status: 'ok' }));
server.get('/metrics', async () => metrics);

server.get('/bookings', async (req, reply) => {
  const { limit = 50, offset = 0 } = (req.query || {}) as any;
  const res = await query('SELECT * FROM bookings ORDER BY created_at DESC LIMIT $1 OFFSET $2', [limit, offset]);
  return res.rows;
});

server.post('/bookings', async (req, reply) => {
  const idk = req.headers['idempotency-key'] as string;
  if (!idk) { reply.code(400); return { error: 'Idempotency-Key required' }; }
  const body = req.body as any;
  const existing = await query('SELECT * FROM bookings WHERE idempotency_key=$1', [idk]);
  if ((existing.rowCount || 0) > 0) return existing.rows[0];

  const bookingId = uuid();
  const lockKey = `lock:${body.flight_id}`;
  const lock = await redis.set(lockKey, bookingId, 'EX', ttl, 'NX');
  if (!lock) { reply.code(409); return { error: 'flight locked' }; }

  const capacity = await redis.get(`capacity:${body.flight_id}`);
  const fallback = await query('SELECT available_kg FROM capacity_slots WHERE flight_id=$1', [body.flight_id]);
  const available = capacity ? Number(capacity) : fallback.rows[0]?.available_kg || 0;
  if (available < body.amount_kg) {
    await redis.del(lockKey);
    reply.code(409);
    return { error: 'insufficient capacity' };
  }

  const ack = await callConnector(body.airline_id, body.amount_kg, body.flight_id);
  if (!ack) {
    await redis.del(lockKey);
    reply.code(502);
    return { error: 'connector reject' };
  }

  await query('INSERT INTO bookings (id, flight_id, airline_id, amount_kg, status, idempotency_key) VALUES ($1,$2,$3,$4,$5,$6)', [bookingId, body.flight_id, body.airline_id, body.amount_kg, 'CONFIRMED', idk]);
  await query('UPDATE capacity_slots SET available_kg = available_kg - $1 WHERE flight_id=$2', [body.amount_kg, body.flight_id]);
  await redis.set(`capacity:${body.flight_id}`, available - body.amount_kg);
  await redis.del(lockKey);
  metrics.bookings += 1;
  const record = { id: bookingId, flight_id: body.flight_id, airline_id: body.airline_id, amount_kg: body.amount_kg, status: 'CONFIRMED', idempotency_key: idk };
  await publishEvent({ type: 'booking.created', payload: record });
  return record;
});

server.get('/bookings/:id', async (req, reply) => {
  const { id } = req.params as any;
  const res = await query('SELECT * FROM bookings WHERE id=$1', [id]);
  if (res.rowCount === 0) { reply.code(404); return { error: 'not found' }; }
  return res.rows[0];
});

async function callConnector(airline: string, amount: number, flightId: string): Promise<boolean> {
  for (let i = 0; i < retryCount; i++) {
    const base = connectorMap[airline] || connectorUrlDefault;
    const res = await fetch(`${base}/connectors/${airline}/book`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ flight_id: flightId, amount_kg: amount }) });
    if (res.ok) {
      const json = await res.json();
      return json.status === 'ACK';
    }
    await new Promise((r) => setTimeout(r, Math.pow(2, i) * 100));
  }
  return false;
}

server.listen({ port: 3003, host: '0.0.0.0' }, (err, address) => {
  if (err) {
    log('error', 'booking start failed', { err });
    process.exit(1);
  }
  log('info', 'booking up', { address });
});

