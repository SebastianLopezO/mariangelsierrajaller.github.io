/*
 * Aburrá Valley geometry in drawing units: scripts/illustrations/valley.mjs strings the
 * cable with it and HeroValley hangs interactive Metrocable cabins from it.
 */

export const VALLEY_VERSION = 1;

export const VALLEY = { width: 1600, top: 112, height: 512 } as const;

export const SKYLINE = { width: 2560, top: 0, height: 270 } as const;

export const SUPPORTS = [
  [-80, 250],
  [410, 206],
  [1120, 206],
  [1690, 150],
] as const;

const SAG = [14, 26, 14] as const;

const FIRST = SUPPORTS[0][0];
const LOOP = SUPPORTS[SUPPORTS.length - 1][0] - FIRST;
const START = 120;

export function cableY(
  x: number,
  supports: readonly (readonly [number, number])[] = SUPPORTS,
  sag: readonly number[] = SAG,
): number {
  let span = 0;
  while (span < supports.length - 2 && x > supports[span + 1][0]) span++;
  const [x1, y1] = supports[span];
  const [x2, y2] = supports[span + 1];
  const t = (x - x1) / (x2 - x1);
  return y1 + (y2 - y1) * t + 4 * t * (1 - t) * sag[span];
}

export function cabinX(index: number, count: number, ride: number): number {
  return (((((index * LOOP) / count + START + ride) % LOOP) + LOOP) % LOOP) + FIRST;
}
