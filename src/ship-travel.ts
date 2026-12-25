export type ShipFuel = {
  enabled: boolean;
  value: number;
  max: number;
};

const nonNegative = (value: unknown, fallback: number) => {
  const number = Number(value ?? fallback);
  return Number.isFinite(number) && number >= 0 ? number : fallback;
};

export function normalizeFuel(data: Partial<ShipFuel> = {}): ShipFuel {
  const max = nonNegative(data?.max, 100);
  // Galaxy Map charges a trip in legs. Four decimals keep those legs adding up to the quoted price.
  const value = Math.round(Math.min(max, nonNegative(data?.value, max)) * 1e4) / 1e4;
  return { enabled: data?.enabled === true, value, max };
}

export function normalizeRotation(value: unknown): number {
  const degrees = Math.round(Number(value) || 0) % 360;
  return degrees < 0 ? degrees + 360 : degrees;
}

export function prepareFuel(fuel: ShipFuel): any {
  const percent = fuel.max > 0 ? (100 * fuel.value) / fuel.max : 0;
  return {
    ...fuel,
    // Round down so a nearly empty tank never reads as more than it holds.
    display: Math.floor(fuel.value * 100) / 100,
    percent: Math.round(percent),
    isFull: fuel.value >= fuel.max,
    statusClass: fuel.value <= 0 ? "critical" : percent <= 25 ? "hd-warning-telemetry" : ""
  };
}
