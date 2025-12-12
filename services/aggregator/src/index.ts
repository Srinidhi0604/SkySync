import Fastify from 'fastify';
import { query } from '../../shared/db';
import { getRedis } from '../../shared/redis';
import { log } from '../../shared/logger';
import { publishEvent } from '../../shared/rabbit';
import fs from 'fs';
import { normalizeCapacity } from './normalize';
import { v4 as uuid } from 'uuid';
import { getEsClient } from '../../shared/elasticsearch';

const server = Fastify({ logger: false });
const redis = getRedis();
let metrics = { ingested: 0, searches: 0 };
const overrides = JSON.parse(fs.readFileSync('./services/aggregator/config/uld-overrides.json', 'utf8'));
const es = getEsClient();
setupIndex();

server.get('/healthz', async () => ({ status: 'ok' }));
server.get('/metrics', async () => metrics);

server.post('/connectors/:airline_id/inventory', async (req, reply) => {
  const { airline_id } = req.params as any;
  const body = req.body as any;
  const norm = normalizeCapacity(body.capacity, overrides, airline_id);
  const flightId = await upsertFlight(body, airline_id);
  const slotId = await upsertCapacity(flightId, norm);
  await publishEvent({ type: 'capacity.ingested', payload: { airline_id, flight_id: flightId, slot_id: slotId, capacity: norm } });
  await indexCapacity(flightId, airline_id, body, norm);
  metrics.ingested += 1;
  reply.code(202);
  return { status: 'accepted', flight_id: flightId };
});

server.get('/search', async (req, reply) => {
  const { origin, destination } = req.query as any;
  const res = await es.search({
    index: 'capacity',
    size: 20,
    query: {
      bool: {
        must: [
          { term: { origin } },
          { term: { destination } }
        ]
      }
    },
    sort: [{ departure_time: 'asc' }]
  });
  metrics.searches += 1;
  const rows = res.hits.hits.map((h: any) => h._source);
  reply.send(rows);
});

async function upsertFlight(body: any, airline_id: string): Promise<string> {
  const { flight_number, origin, destination, departure_time } = body;
  const existing = await query('SELECT id FROM flights WHERE flight_number=$1 AND airline_id=$2', [flight_number, airline_id]);
  if ((existing.rowCount || 0) > 0) return existing.rows[0].id;
  const id = uuid();
  await query('INSERT INTO flights (id, airline_id, origin, destination, departure_time, flight_number) VALUES ($1,$2,$3,$4,$5,$6)', [
    id,
    airline_id,
    origin,
    destination,
    departure_time,
    flight_number
  ]);
  return id;
}

async function upsertCapacity(flightId: string, norm: any): Promise<string> {
  const existing = await query('SELECT id FROM capacity_slots WHERE flight_id=$1', [flightId]);
  if ((existing.rowCount || 0) > 0) {
    await query('UPDATE capacity_slots SET available_kg=$1 WHERE flight_id=$2', [norm.estimated_kg_equivalent, flightId]);
    await redis.set(`capacity:${flightId}`, norm.estimated_kg_equivalent);
    return existing.rows[0].id;
  }
  const id = uuid();
  await query('INSERT INTO capacity_slots (id, flight_id, available_kg, source) VALUES ($1,$2,$3,$4)', [
    id,
    flightId,
    norm.estimated_kg_equivalent,
    'ingest'
  ]);
  await redis.set(`capacity:${flightId}`, norm.estimated_kg_equivalent);
  return id;
}

async function indexCapacity(flightId: string, airlineId: string, body: any, norm: any) {
  await es.index({
    index: 'capacity',
    id: flightId,
    document: {
      flight_id: flightId,
      airline_id: airlineId,
      flight_number: body.flight_number,
      origin: body.origin,
      destination: body.destination,
      departure_time: body.departure_time,
      available_kg: norm.estimated_kg_equivalent
    }
  });
  await es.indices.refresh({ index: 'capacity' });
}

server.listen({ port: 3002, host: '0.0.0.0' }, (err, address) => {
  if (err) {
    log('error', 'aggregator start failed', { err });
    process.exit(1);
  }
  log('info', 'aggregator up', { address });
});

async function setupIndex() {
  try {
    const exists = await es.indices.exists({ index: 'capacity' });
    if (!exists) {
      await es.indices.create({
        index: 'capacity',
        mappings: {
          properties: {
            flight_id: { type: 'keyword' },
            airline_id: { type: 'keyword' },
            flight_number: { type: 'keyword' },
            origin: { type: 'keyword' },
            destination: { type: 'keyword' },
            departure_time: { type: 'date' },
            available_kg: { type: 'integer' }
          }
        }
      });
    } else {
      await es.indices.putMapping({
        index: 'capacity',
        properties: {
          flight_id: { type: 'keyword' },
          airline_id: { type: 'keyword' },
          flight_number: { type: 'keyword' },
          origin: { type: 'keyword' },
          destination: { type: 'keyword' },
          departure_time: { type: 'date' },
          available_kg: { type: 'integer' }
        }
      });
    }
  } catch (err) {
    log('error', 'es index create failed', { err });
  }
}

