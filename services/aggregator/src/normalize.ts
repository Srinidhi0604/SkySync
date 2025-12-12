export type CapacityInput = {
  amount: number;
  unit: 'KG' | 'ULD' | 'PALLET' | 'CBM';
  uld_type?: string;
  pallet_kg_estimate?: number;
  density_kg_per_cbm?: number;
};

const defaults = { LD3: 1350, PMC: 2500, LD7: 2000 } as const;

export function normalizeCapacity(input: CapacityInput, overrides: Record<string, Record<string, number>>, airlineId: string) {
  const { unit, amount } = input;
  if (unit === 'KG') return { unit: 'KG', amount_kg: amount, estimated_kg_equivalent: amount };
  if (unit === 'ULD') {
    const u = input.uld_type || 'LD3';
    const table = overrides[airlineId] || {};
    const kg = (table[u] || (defaults as any)[u] || defaults.LD3) * amount;
    return { unit: 'ULD', amount, uld_type: u, estimated_kg_equivalent: kg };
  }
  if (unit === 'PALLET') {
    const est = input.pallet_kg_estimate || 800;
    return { unit: 'PALLET', amount, estimated_kg_equivalent: est * amount };
  }
  if (unit === 'CBM') {
    const density = input.density_kg_per_cbm || 167;
    return { unit: 'CBM', amount, estimated_kg_equivalent: density * amount };
  }
  throw new Error('unsupported unit');
}



