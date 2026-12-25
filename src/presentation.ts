export function getEquipmentCategoryStyle(category: string): { key: string; icon: string } {
  const name = category.trim().toLowerCase();
  if (/^weapons?$/.test(name)) return { key: "weapons", icon: "fa-crosshairs" };
  if (/^defen[cs]e$/.test(name)) return { key: "defense", icon: "fa-shield-halved" };
  if (name === "utility") return { key: "utility", icon: "fa-screwdriver-wrench" };
  if (/^engines?$/.test(name)) return { key: "engines", icon: "fa-rocket" };
  return { key: "neutral", icon: "fa-cubes" };
}

/** Keep an already sorted set of callouts apart without moving them farther than necessary. */
export function distributeCallouts(positions: number[], start: number, end: number, spacing: number): number[] {
  if (!positions.length) return [];
  const gap = Math.min(spacing, Math.max(0, end - start) / Math.max(1, positions.length - 1));
  const result: number[] = [];
  for (const [index, desired] of positions.entries()) {
    const earliest = index === 0 ? start : result[index - 1] + gap;
    const latest = end - (positions.length - 1 - index) * gap;
    result.push(Math.max(earliest, Math.min(latest, desired)));
  }
  return result;
}
