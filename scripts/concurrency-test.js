const fetch = require('cross-fetch');
const flightId = process.env.TEST_FLIGHT_ID;
const airlineId = process.env.TEST_AIRLINE_ID;
const baseUrl = process.env.GATEWAY_URL || 'http://localhost:8080';
const parallel = Number(process.env.PARALLEL || 5);
const amount = Number(process.env.AMOUNT_KG || 500);

async function main() {
  if (!flightId || !airlineId) throw new Error('TEST_FLIGHT_ID and TEST_AIRLINE_ID required');
  const tasks = Array.from({ length: parallel }).map((_, i) => book(i));
  const results = await Promise.all(tasks);
  const confirmed = results.filter((r) => r.status === 'CONFIRMED');
  const totalConfirmed = confirmed.reduce((acc, b) => acc + b.amount_kg, 0);
  console.log(JSON.stringify({ totalConfirmed, attempts: parallel, amountPer: amount }, null, 2));
  if (totalConfirmed > amount * parallel) {
    console.error('overbook?');
    process.exit(1);
  }
  console.log('concurrency test done');
}

async function book(i) {
  const res = await fetch(`${baseUrl}/bookings`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Idempotency-Key': `concurrency-${i}`
    },
    body: JSON.stringify({ flight_id: flightId, airline_id: airlineId, amount_kg: amount })
  });
  if (!res.ok) {
    const text = await res.text();
    console.error('failed', i, text);
    return { status: 'FAILED', amount_kg: 0 };
  }
  return res.json();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});



