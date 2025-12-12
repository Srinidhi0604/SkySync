import Fastify from 'fastify';
import { query } from '../../shared/db';
import { log } from '../../shared/logger';
import fs from 'fs';
import path from 'path';
import { v4 as uuid } from 'uuid';

const server = Fastify({ logger: false });
let metrics = { runs: 0 };

server.get('/healthz', async () => ({ status: 'ok' }));
server.get('/metrics', async () => metrics);

server.get('/settlement/run', async (req) => {
  const { from, to } = req.query as any;
  const rep = await runSettlement(from, to);
  metrics.runs += 1;
  return rep;
});

async function runSettlement(from?: string, to?: string) {
  const res = await query(
    `SELECT airline_id, COUNT(*) as bookings, COALESCE(SUM(amount_kg),0) as total_kg
       FROM bookings
       WHERE status='CONFIRMED'
       GROUP BY airline_id`
  );
  const ratePerKg = Number(process.env.SETTLEMENT_RATE_PER_KG || 1.2);
  const lines = res.rows.map((r) => ({
    airline_id: r.airline_id,
    bookings: Number(r.bookings),
    total_kg: Number(r.total_kg),
    amount_due: Number(r.total_kg) * ratePerKg
  }));

  const id = uuid();
  const dir = path.resolve('./data/recon');
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  const csvPath = path.join(dir, `settlement-${Date.now()}.csv`);
  const header = 'airline_id,bookings,total_kg,amount_due\n';
  const body = lines.map((l) => `${l.airline_id},${l.bookings},${l.total_kg},${l.amount_due.toFixed(2)}`).join('\n');
  fs.writeFileSync(csvPath, header + body);

  const summary = { lines, rate_per_kg: ratePerKg, from, to, csvPath };
  await query('INSERT INTO settlement_reports (id, from_ts, to_ts, csv_path, summary) VALUES ($1,$2,$3,$4,$5)', [
    id,
    from ? new Date(from) : null,
    to ? new Date(to) : null,
    csvPath,
    summary
  ]);
  return { id, ...summary };
}

const intervalMinutes = Number(process.env.SETTLEMENT_INTERVAL_MINUTES || 60);
setInterval(() => {
  runSettlement().catch((err) => log('error', 'settlement interval failed', { err }));
}, intervalMinutes * 60 * 1000);

server.listen({ port: 3011, host: '0.0.0.0' }, (err, address) => {
  if (err) {
    log('error', 'settlement start failed', { err });
    process.exit(1);
  }
  log('info', 'settlement up', { address });
});



