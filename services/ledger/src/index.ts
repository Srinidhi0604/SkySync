import Fastify from 'fastify';
import { subscribeEvents } from '../../shared/rabbit';
import { query } from '../../shared/db';
import { log } from '../../shared/logger';
import fs from 'fs';
import crypto from 'crypto';

const server = Fastify({ logger: false });
const auditPath = process.env.AUDIT_LOG_PATH || './data/audit.log';
const hmacKey = fs.readFileSync(process.env.AUDIT_HMAC_KEY_PATH || './secrets/audit_hmac.key');
let metrics = { events: 0 };

subscribeEvents('ledger-audit', async (event) => {
  const line = JSON.stringify({ ...event, ts: new Date().toISOString() }) + '\n';
  fs.appendFileSync(auditPath, line);
  metrics.events += 1;
  await query('INSERT INTO audit_events (id, type, payload) VALUES (gen_random_uuid(), $1, $2)', [event.type, event.payload]);
});

server.get('/audit', async (req) => {
  const { booking_id } = req.query as any;
  const res = await query("SELECT * FROM audit_events WHERE payload->>'booking_id' = $1", [booking_id || '']);
  return res.rows;
});

server.get('/healthz', async () => ({ status: 'ok' }));
server.get('/metrics', async () => metrics);

server.listen({ port: 3004, host: '0.0.0.0' }, (err, address) => {
  if (err) {
    log('error', 'ledger start failed', { err });
    process.exit(1);
  }
  log('info', 'ledger up', { address });
});

export function signFile(path: string): string {
  const data = fs.readFileSync(path);
  const h = crypto.createHmac('sha256', hmacKey);
  h.update(data);
  return h.digest('hex');
}

