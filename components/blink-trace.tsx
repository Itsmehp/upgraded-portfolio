import { SAMPLE_RATE, createRandom, createSignal } from "@/lib/blink";

/** A still recording with two blinks, from the same signal generator as the live demo. */
export function BlinkTrace() {
  const signal = createSignal(createRandom(12));
  const points: string[] = [];
  for (let n = 0; n < SAMPLE_RATE * 3; n++) {
    if (n === 190 || n === 500) signal.blink();
    points.push(`${((n / (SAMPLE_RATE * 3)) * 800).toFixed(1)},${(360 - signal.next() * 1.9).toFixed(1)}`);
  }
  return (
    <svg viewBox="0 0 800 500" preserveAspectRatio="none" aria-hidden="true">
      <line x1="0" x2="800" y1="262" y2="262" className="threshold" />
      <polyline points={points.join(" ")} className="signal" />
    </svg>
  );
}
