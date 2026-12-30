/** Synthetic forehead-electrode signal, a blink detector, and a very small Tetris. */

export const SAMPLE_RATE = 250; // the Cyton board samples at 250 Hz
const BLINK_SAMPLES = Math.round(SAMPLE_RATE * 0.3);
const REFRACTORY = Math.round(SAMPLE_RATE * 0.35);
const CALIBRATION = SAMPLE_RATE; // one second

export function createRandom(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Produces microvolts: background rhythm plus noise, with a spike after blink(). */
export function createSignal(random: () => number = Math.random) {
  let n = 0;
  let blinkAt = -Infinity;
  return {
    blink() {
      blinkAt = n;
    },
    next() {
      const t = n / SAMPLE_RATE;
      const rhythm = 7 * Math.sin(2 * Math.PI * 10 * t) + 4 * Math.sin(2 * Math.PI * 3.1 * t);
      const noise = (random() + random() - 1) * 14;
      const age = (n - blinkAt) / BLINK_SAMPLES;
      const spike = age >= 0 && age < 1 ? 130 * Math.sin(Math.PI * age) ** 3 : 0;
      n++;
      return rhythm + noise + spike;
    },
  };
}

/** Learns a baseline first, then reports each upward threshold crossing once. */
export function createDetector() {
  let seen = 0;
  let mean = 0;
  let m2 = 0;
  let last = -Infinity;
  return {
    get threshold() {
      return seen < CALIBRATION ? null : mean + 5 * Math.sqrt(m2 / CALIBRATION);
    },
    push(value: number) {
      if (seen < CALIBRATION) {
        seen++;
        const d = value - mean;
        mean += d / seen;
        m2 += d * (value - mean);
        return false;
      }
      seen++;
      if (value > this.threshold! && seen - last > REFRACTORY) {
        last = seen;
        return true;
      }
      return false;
    },
  };
}

export const COLS = 8;
export const ROWS = 12;
type Cell = [x: number, y: number];
export type Game = { stack: number[][]; piece: Cell[]; kind: number; x: number; y: number; lines: number };

const SHAPES: Cell[][] = [
  [[-1, 0], [0, 0], [1, 0], [0, 1]],
  [[-1, 0], [0, 0], [1, 0], [1, 1]],
  [[-1, 0], [0, 0], [1, 0], [-1, 1]],
  [[-1, 0], [0, 0], [1, 0], [2, 0]],
  [[-1, 0], [0, 0], [0, 1], [1, 1]],
];

const emptyRow = () => Array<number>(COLS).fill(0);
const spawn = (random: () => number) => {
  const kind = Math.floor(random() * SHAPES.length);
  return { kind: kind + 1, piece: SHAPES[kind], x: 3, y: 1 };
};
const fits = (stack: number[][], piece: Cell[], x: number, y: number) =>
  piece.every(([px, py]) => {
    const cx = x + px;
    const cy = y + py;
    return cx >= 0 && cx < COLS && cy < ROWS && (cy < 0 || stack[cy][cx] === 0);
  });

export const newGame = (random: () => number = Math.random): Game => ({
  stack: Array.from({ length: ROWS }, emptyRow),
  lines: 0,
  ...spawn(random),
});

export function rotate(g: Game): Game {
  const piece = g.piece.map(([x, y]): Cell => [-y || 0, x]);
  const kick = [0, -1, 1, -2].find((dx) => fits(g.stack, piece, g.x + dx, g.y));
  return kick === undefined ? g : { ...g, piece, x: g.x + kick };
}

export const move = (g: Game, dx: number): Game =>
  fits(g.stack, g.piece, g.x + dx, g.y) ? { ...g, x: g.x + dx } : g;

export function drop(g: Game, random: () => number = Math.random): Game {
  if (fits(g.stack, g.piece, g.x, g.y + 1)) return { ...g, y: g.y + 1 };
  const stack = g.stack.map((r) => [...r]);
  for (const [px, py] of g.piece) if (g.y + py >= 0) stack[g.y + py][g.x + px] = g.kind;
  const kept = stack.filter((r) => r.some((c) => c === 0));
  const cleared = ROWS - kept.length;
  const next: Game = {
    stack: [...Array.from({ length: cleared }, emptyRow), ...kept],
    lines: g.lines + cleared,
    ...spawn(random),
  };
  return fits(next.stack, next.piece, next.x, next.y) ? next : newGame(random);
}
