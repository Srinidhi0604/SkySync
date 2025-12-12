import Fastify from 'fastify';
import { query } from '../../shared/db';
import { getRedis } from '../../shared/redis';
import { log } from '../../shared/logger';
import fs from 'fs';
import path from 'path';
import { v4 as uuid } from 'uuid';

const server = Fastify({ logger: false });
const redis = getRedis();
let metrics = { runs: 0 };

server.get('/healthz', async () => ({ status: 'ok' }));
server.get('/metrics', async () => metrics);

server.get('/reconciliation/run', async (req) => {
  const { from, to } = req.query as any;
  const report = await runRecon(from, to);
  metrics.runs += 1;
  return report;
});

async function runRecon(from?: string, to?: string) {
  const res = await query(
    `SELECT flights.id as flight_id, flights.airline_id, flights.flight_number, capacity_slots.available_kg,
            COALESCE((SELECT SUM(amount_kg) FROM bookings WHERE flight_id = flights.id AND status='CONFIRMED'),0) AS booked_kg
       FROM flights
       JOIN capacity_slots ON capacity_slots.flight_id = flights.id
       ORDER BY flights.departure_time ASC
       LIMIT 100`
  );

  const rows = res.rows.map((r) => {
    const redisKey = `capacity:${r.flight_id}`;
    return { ...r, redisKey };
  });

  const discrepancies: any[] = [];
  for (const r of rows) {
    const redisValRaw = await redis.get(r.redisKey);
    const redisVal = redisValRaw ? Number(redisValRaw) : null;
    const airlineSnapshot = Math.max(0, r.available_kg - 10); // simulate airline view offset
    const diffDbRedis = redisVal === null ? r.available_kg : r.available_kg - redisVal;
    const diffAirline = r.available_kg - airlineSnapshot;
    if (diffDbRedis !== 0 || diffAirline !== 0) {
      discrepancies.push({
        flight_id: r.flight_id,
        airline_id: r.airline_id,
        published_kg: r.available_kg,
        redis_kg: redisVal,
        airline_view_kg: airlineSnapshot,
        diff_db_vs_redis: diffDbRedis,
        diff_db_vs_airline: diffAirline
      });
    }
  }

  const id = uuid();
  const dir = path.resolve('./data/recon');
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  const csvPath = path.join(dir, `recon-${Date.now()}.csv`);
  const header = 'flight_id,airline_id,published_kg,redis_kg,airline_view_kg,diff_db_vs_redis,diff_db_vs_airline\n';
  const body = discrepancies
    .map(
      (d) =>
        `${d.flight_id},${d.airline_id},${d.published_kg},${d.redis_kg ?? ''},${d.airline_view_kg},${d.diff_db_vs_redis},${d.diff_db_vs_airline}`
    )
    .join('\n');
  fs.writeFileSync(csvPath, header + body);

  const summary = { count: discrepancies.length, from, to, csvPath };
  await query('INSERT INTO reconciliation_reports (id, from_ts, to_ts, csv_path, summary) VALUES ($1,$2,$3,$4,$5)', [
    id,
    from ? new Date(from) : null,
    to ? new Date(to) : null,
    csvPath,
    summary
  ]);

  return { id, ...summary };
}

const intervalMinutes = Number(process.env.RECON_INTERVAL_MINUTES || 30);
setInterval(() => {
  runRecon().catch((err) => log('error', 'recon interval failed', { err }));
}, intervalMinutes * 60 * 1000);

server.listen({ port: 3010, host: '0.0.0.0' }, (err, address) => {
  if (err) {
    log('error', 'reconciliation start failed', { err });
    process.exit(1);
  }
  log('info', 'reconciliation up', { address });
});



