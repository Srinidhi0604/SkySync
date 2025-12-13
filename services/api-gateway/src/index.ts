import Fastify from 'fastify';
import fetch from 'cross-fetch';
import { log } from '../../shared/logger';
import cors from '@fastify/cors';
import { handleChatBooking, getAuditLog } from './chatBooking.service';
import { attachTenantHeader, extractTenantId } from './tenant.middleware';
import { fetchWithReliability } from './reliability/upstream';

const server = Fastify({ logger: false });
server.register(cors, { origin: '*', methods: ['GET', 'POST', 'OPTIONS'] });
const authUrl = process.env.AUTH_URL || 'http://localhost:3001';
const aggUrl = process.env.AGGREGATOR_URL || 'http://localhost:3002';
const bookingUrl = process.env.BOOKING_URL || 'http://localhost:3003';
const port = Number(process.env.GATEWAY_PORT || 8080);
let metrics = { requests: 0 };

const ledgerUrl = process.env.LEDGER_URL || 'http://ledger:3004';
const healthTargets: Record<string, string> = {
  gateway: 'self', // Special case: gateway returns its own status directly
  auth: `${authUrl}/healthz`,
  booking: `${bookingUrl}/healthz`,
  aggregator: `${aggUrl}/healthz`,
  ledger: `${ledgerUrl}/healthz`
};

server.get('/healthz', async () => ({ status: 'ok' }));
server.get('/metrics', async () => metrics);

server.addHook('onRequest', async () => { metrics.requests += 1; });
server.addHook('preHandler', async (req) => {
  extractTenantId(req);
});

function withTenantHeaders(req: any, headers: Record<string, string> = {}) {
  const tenantId = (req as any).tenantId || extractTenantId(req);
  return attachTenantHeader(headers, tenantId);
}

server.post('/chat/booking', async (req, reply) => {
  try {
    const body = req.body as any;
    const user = body.user || { email: "guest@skysync.ai", role: "broker" };
    const response = await handleChatBooking({
      text: body.text,
      user,
      autoBook: body.autoBook,
      tenantId: (req as any).tenantId || extractTenantId(req)
    });
    return response;
  } catch (err: any) {
    reply.code(500);
    return { error: err?.message || "chat booking failed" };
  }
});

server.get('/chat/audit', async () => getAuditLog());

server.post('/auth/login', async (req, reply) => {
  const res = await fetchWithReliability("auth", (req as any).tenantId, `${authUrl}/auth/login`, {
    method: 'POST',
    headers: withTenantHeaders(req, { 'Content-Type': 'application/json' }),
    body: JSON.stringify(req.body)
  });
  reply.code(res.status);
  return res.json();
});

server.get('/search', async (req, reply) => {
  const query = (req.raw.url || '').split('?')[1] || '';
  const res = await fetchWithReliability("aggregator", (req as any).tenantId, `${aggUrl}/search?${query}`, { headers: withTenantHeaders(req) });
  reply.code(res.status);
  return res.json();
});

server.post('/bookings', async (req, reply) => {
  const idk = req.headers['idempotency-key'] as string;
  const res = await fetchWithReliability("booking", (req as any).tenantId, `${bookingUrl}/bookings`, {
    method: 'POST',
    headers: withTenantHeaders(req, { 'Content-Type': 'application/json', 'Idempotency-Key': idk }),
    body: JSON.stringify(req.body)
  });
  reply.code(res.status);
  return res.json();
});

server.get('/bookings', async (req, reply) => {
  const query = (req.raw.url || '').split('?')[1] || '';
  const res = await fetchWithReliability("booking", (req as any).tenantId, `${bookingUrl}/bookings?${query}`, { headers: withTenantHeaders(req) });
  reply.code(res.status);
  return res.json();
});

server.get('/bookings/:id', async (req, reply) => {
  const { id } = req.params as any;
  const res = await fetchWithReliability("booking", (req as any).tenantId, `${bookingUrl}/bookings/${id}`, { headers: withTenantHeaders(req) });
  reply.code(res.status);
  return res.json();
});

server.get('/health/:service', async (req, reply) => {
  const { service } = req.params as any;
  const target = healthTargets[service];
  if (!target) { reply.code(404); return { status: 'unknown service' }; }
  // Gateway self-check
  if (target === 'self') return { status: 'ok', code: 200 };
  try {
    const res = await fetch(target, { timeout: 5000 } as any);
    return { status: res.ok ? 'ok' : 'degraded', code: res.status };
  } catch (err) {
    return { status: 'down' };
  }
});

server.post('/connectors/:airline_id/inventory', async (req, reply) => {
  const { airline_id } = req.params as any;
  const res = await fetchWithReliability("aggregator", (req as any).tenantId, `${aggUrl}/connectors/${airline_id}/inventory`, {
    method: 'POST',
    headers: withTenantHeaders(req, { 'Content-Type': 'application/json' }),
    body: JSON.stringify(req.body)
  });
  reply.code(res.status);
  return res.json();
});

server.listen({ port, host: '0.0.0.0' }, (err, address) => {
  if (err) {
    log('error', 'gateway start failed', { err });
    process.exit(1);
  }
  log('info', 'gateway up', { address });
});

