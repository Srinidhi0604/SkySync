import { normalizeCapacity } from '../services/aggregator/src/normalize';

const overrides = { ALPHA: { LD3: 1400 } };

test('kg only', () => {
  const res = normalizeCapacity({ amount: 500, unit: 'KG' }, overrides, 'ALPHA');
  expect(res.estimated_kg_equivalent).toBe(500);
});

test('uld default', () => {
  const res = normalizeCapacity({ amount: 1, unit: 'ULD', uld_type: 'LD3' }, overrides, 'BRAVO');
  expect(res.estimated_kg_equivalent).toBe(1350);
});

test('uld override per airline', () => {
  const res = normalizeCapacity({ amount: 2, unit: 'ULD', uld_type: 'LD3' }, overrides, 'ALPHA');
  expect(res.estimated_kg_equivalent).toBe(2800);
});

test('pallet with estimate', () => {
  const res = normalizeCapacity({ amount: 2, unit: 'PALLET', pallet_kg_estimate: 900 }, overrides, 'ALPHA');
  expect(res.estimated_kg_equivalent).toBe(1800);
});

test('cbm only density default', () => {
  const res = normalizeCapacity({ amount: 1.5, unit: 'CBM' }, overrides, 'ALPHA');
  expect(res.estimated_kg_equivalent).toBeCloseTo(250.5);
});

test('cbm custom density', () => {
  const res = normalizeCapacity({ amount: 2, unit: 'CBM', density_kg_per_cbm: 200 }, overrides, 'ALPHA');
  expect(res.estimated_kg_equivalent).toBe(400);
});



