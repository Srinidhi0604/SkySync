import Fastify from 'fastify';
import { log } from '../../shared/logger';

const server = Fastify({ logger: false });
let metrics = { bookings: 0, inventory: 0 };
let capacities: Record<string, number> = {};

server.get('/healthz', async () => ({ status: 'ok' }));
server.get('/metrics', async () => metrics);

server.post('/connectors/:airline_id/inventory', async (req) => {
  const { airline_id } = req.params as any;
  const body = req.body as any;
  const key = `${airline_id}-${body.flight_number}`;
  // Bravo treats pallets as 900kg each
  const mult = body.capacity.unit === 'PALLET' ? 900 : 1;
  capacities[key] = body.capacity.amount * mult;
  metrics.inventory += 1;
  return { status: 'accepted' };
});

server.post('/connectors/:airline_id/book', async (req, reply) => {
  const { airline_id } = req.params as any;
  const body = req.body as any;
  const key = `${airline_id}-${body.flight_id}`;
  const available = capacities[key] ?? 8_000;
  if (body.amount_kg <= available) {
    capacities[key] = available - body.amount_kg;
    metrics.bookings += 1;
    return { status: 'ACK' };
  }
  reply.code(409);
  return { status: 'REJECT' };
});

server.listen({ port: 3007, host: '0.0.0.0' }, (err, address) => {
  if (err) {
    log('error', 'connector bravo failed', { err });
    process.exit(1);
  }
  log('info', 'connector bravo up', { address });
});



