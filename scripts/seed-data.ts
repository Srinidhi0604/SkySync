import { Pool } from 'pg';
import Redis from 'ioredis';
import { v4 as uuid } from 'uuid';
import fs from 'fs';
import { Client } from '@elastic/elasticsearch';

const pool = new Pool({ connectionString: process.env.DATABASE_URL || 'postgres://postgres:postgres@localhost:5432/cargos' });
const redis = new Redis(process.env.REDIS_URL || 'redis://localhost:6379');
const es = new Client({ node: process.env.ELASTICSEARCH_URL || 'http://localhost:9200' });

async function main() {
  await runMigrations();
  await seedUsers();
  const airlines = await seedAirlines();
  const flights = await seedFlights(airlines);
  await seedCapacity(flights);
  console.log('seed complete');
  process.exit(0);
}

async function runMigrations() {
  const files = [
    './services/auth/migrations/001_init.sql',
    './services/aggregator/migrations/001_init.sql',
    './services/aggregator/migrations/002_unique_flight.sql',
    './services/booking/migrations/001_init.sql',
    './services/ledger/migrations/001_init.sql',
    './services/reconciliation/migrations/001_init.sql',
    './services/settlement/migrations/001_init.sql'
  ];
  for (const f of files) {
    const sql = fs.readFileSync(f, 'utf8');
    await pool.query(sql);
  }
}

async function seedUsers() {
  const users = [
    { email: 'platform_admin@example.com', password: 'password', role: 'platform_admin' },
    { email: 'airline_admin@example.com', password: 'password', role: 'airline_admin' },
    { email: 'forwarder@example.com', password: 'password', role: 'forwarder' }
  ];
  for (const u of users) {
    await pool.query(
      'INSERT INTO users (id, email, password_hash, role) VALUES ($1,$2,$3,$4) ON CONFLICT (email) DO NOTHING',
      [uuid(), u.email, hashPassword(u.password), u.role]
    );
  }
}

function hashPassword(pwd: string) {
  const crypto = require('crypto');
  return crypto.createHash('sha256').update(pwd).digest('hex');
}

async function seedAirlines() {
  const ids: string[] = [];
  const airlines = [
    { id: 'ALPHA', name: 'Alpha Air' },
    { id: 'BRAVO', name: 'Bravo Air' },
    { id: 'CHARLIE', name: 'Charlie Cargo' }
  ];
  for (const a of airlines) {
    await pool.query('INSERT INTO airlines (id, name) VALUES ($1,$2) ON CONFLICT (id) DO NOTHING', [a.id, a.name]);
    ids.push(a.id);
  }
  return ids;
}

async function seedFlights(airlines: string[]) {
  const flights: { id: string; airline_id: string; origin: string; destination: string; departure_time: Date; flight_number: string }[] = [];
  const today = new Date();
  for (let i = 0; i < 100; i++) {
    const airline = airlines[i % airlines.length];
    const dep = new Date(today.getTime() + (i + 1) * 3 * 3600 * 1000);
    const flight = {
      id: uuid(),
      airline_id: airline,
      origin: i % 3 === 0 ? 'DEL' : i % 3 === 1 ? 'SFO' : 'SIN',
      destination: i % 3 === 0 ? 'LHR' : i % 3 === 1 ? 'JFK' : 'DXB',
      departure_time: dep,
      flight_number: `${airline}${1000 + i}`
    };
    flights.push(flight);
    await pool.query(
      'INSERT INTO flights (id, airline_id, origin, destination, departure_time, flight_number) VALUES ($1,$2,$3,$4,$5,$6) ON CONFLICT (id) DO NOTHING',
      [flight.id, flight.airline_id, flight.origin, flight.destination, flight.departure_time, flight.flight_number]
    );
  }
  return flights;
}

async function seedCapacity(flights: any[]) {
  for (const f of flights) {
    const amountKg = 5000 - Math.floor(Math.random() * 1000);
    await pool.query(
      'INSERT INTO capacity_slots (id, flight_id, available_kg, source) VALUES ($1,$2,$3,$4) ON CONFLICT (flight_id) DO UPDATE SET available_kg = EXCLUDED.available_kg',
      [uuid(), f.id, amountKg, 'seed']
    );
    await redis.set(`capacity:${f.id}`, amountKg);
    await es.index({
      index: 'capacity',
      id: f.id,
      document: {
        flight_id: f.id,
        airline_id: f.airline_id,
        flight_number: f.flight_number,
        origin: f.origin,
        destination: f.destination,
        departure_time: f.departure_time,
        available_kg: amountKg
      }
    });
  }
  await es.indices.refresh({ index: 'capacity' });
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

