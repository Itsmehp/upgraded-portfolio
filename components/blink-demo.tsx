"use client";
import { useEffect, useRef, useState } from "react";
import { COLS, ROWS, SAMPLE_RATE, createDetector, createSignal, drop, move, newGame, rotate } from "@/lib/blink";
import { BlinkTrace } from "./blink-trace";

const SECONDS = 4;
const DROP_EVERY = 0.65;

export function BlinkDemo() {
  const [running, setRunning] = useState(false);
  const [started, setStarted] = useState(false);
  const [message, setMessage] = useState("Each blink rotates the falling piece.");
  const trace = useRef<HTMLCanvasElement>(null);
  const well = useRef<HTMLCanvasElement>(null);
  const rig = useRef<{ blink(): void; move(dx: number): void }>(null);

  useEffect(() => {
    if (!running) return;
    const signal = createSignal();
    const detector = createDetector();
    const samples: number[] = [];
    const hits: number[] = [];
    let total = 0;
    let blinks = 0;
    let calibrated = false;
    let game = newGame();
    let fall = 0;
    let previous = performance.now();
    let request = 0;
    let onScreen = true;

    rig.current = { blink: signal.blink, move: (dx) => (game = move(game, dx)) };

    const fit = (canvas: HTMLCanvasElement) => {
      const ratio = Math.min(devicePixelRatio, 2);
      const w = Math.round(canvas.clientWidth * ratio);
      const h = Math.round(canvas.clientHeight * ratio);
      if (canvas.width !== w || canvas.height !== h) Object.assign(canvas, { width: w, height: h });
      const g = canvas.getContext("2d")!;
      g.clearRect(0, 0, w, h);
      return { g, w, h, ratio };
    };

    const draw = () => {
      const style = getComputedStyle(trace.current!);
      const line = style.getPropertyValue("--trace");
      const brass = style.getPropertyValue("--brass");
      {
        const { g, w, h, ratio } = fit(trace.current!);
        const span = SECONDS * SAMPLE_RATE;
        const x = (n: number) => w - ((total - n) / span) * w;
        const y = (uv: number) => h * 0.78 - (uv / 170) * h * 0.72;
        g.fillStyle = brass;
        g.globalAlpha = 0.28;
        for (const n of hits) g.fillRect(x(n) - 14 * ratio, 0, 28 * ratio, h);
        g.globalAlpha = 1;
        const threshold = detector.threshold;
        if (threshold !== null) {
          g.strokeStyle = brass;
          g.lineWidth = 1.5 * ratio;
          g.setLineDash([6 * ratio, 6 * ratio]);
          g.beginPath();
          g.moveTo(0, y(threshold));
          g.lineTo(w, y(threshold));
          g.stroke();
          g.setLineDash([]);
        }
        g.strokeStyle = line;
        g.lineWidth = 2 * ratio;
        g.lineJoin = "round";
        g.beginPath();
        const first = total - samples.length;
        samples.forEach((uv, i) => (i ? g.lineTo(x(first + i), y(uv)) : g.moveTo(x(first + i), y(uv))));
        g.stroke();
      }
      {
        const { g, w, h, ratio } = fit(well.current!);
        const size = Math.min(w / COLS, h / ROWS);
        const cell = (cx: number, cy: number) => {
          g.beginPath();
          g.roundRect(cx * size + ratio, cy * size + ratio, size - 2 * ratio, size - 2 * ratio, size * 0.14);
          g.fill();
        };
        g.fillStyle = line;
        game.stack.forEach((row, cy) => row.forEach((c, cx) => c && cell(cx, cy)));
        g.fillStyle = brass;
        game.piece.forEach(([px, py]) => cell(game.x + px, game.y + py));
      }
    };

    const tick = (time: number) => {
      const dt = Math.min(0.1, (time - previous) / 1000);
      previous = time;
      for (let i = Math.round(dt * SAMPLE_RATE); i > 0; i--) {
        const uv = signal.next();
        samples.push(uv);
        total++;
        if (detector.push(uv)) {
          hits.push(total);
          blinks++;
          game = rotate(game);
          setMessage(`${blinks} ${blinks === 1 ? "blink" : "blinks"} detected`);
        }
      }
      samples.splice(0, samples.length - SECONDS * SAMPLE_RATE);
      while (hits.length && hits[0] < total - SECONDS * SAMPLE_RATE) hits.shift();
      if (!calibrated && detector.threshold !== null) {
        calibrated = true;
        setMessage("Baseline set. Anything above the dashed line counts as a blink.");
      }
      if (calibrated) fall += dt;
      if (fall > DROP_EVERY) {
        fall = 0;
        game = drop(game);
      }
      draw();
      if (onScreen) request = requestAnimationFrame(tick);
    };
    const watch = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(request);
      onScreen = entry.isIntersecting;
      previous = performance.now();
      if (onScreen) request = requestAnimationFrame(tick);
    });
    watch.observe(well.current!);
    return () => {
      watch.disconnect();
      cancelAnimationFrame(request);
      rig.current = null;
    };
  }, [running]);

  function toggle() {
    setMessage(running ? "Stopped." : "Hold still. Measuring your baseline for one second.");
    setStarted(true);
    setRunning(!running);
  }

  return (
    <div
      className="blink"
      role="group"
      aria-label="Blink-controlled Tetris demo"
      onKeyDown={(e) => {
        const step = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
        if (!step || !running) return;
        e.preventDefault();
        rig.current?.move(step);
      }}
    >
      <div className="trace" aria-hidden="true">
        {!started && <BlinkTrace />}
        <canvas ref={trace} />
      </div>
      <canvas className="well" ref={well} aria-hidden="true" />
      <div className="blink-controls">
        <button
          type="button"
          className="button blink-button"
          onPointerDown={() => rig.current?.blink()}
          onClick={(e) => {
            if (!running) toggle();
            else if (e.detail === 0) rig.current?.blink(); // keyboard and assistive tech
          }}
        >
          {running ? "Blink" : "Start the headset"}
        </button>
        {running && (
          <>
            <button type="button" className="button quiet" onClick={() => rig.current?.move(-1)}>Left</button>
            <button type="button" className="button quiet" onClick={() => rig.current?.move(1)}>Right</button>
            <button type="button" className="button quiet" onClick={toggle}>Stop</button>
          </>
        )}
      </div>
      <p role="status" className="blink-status">{message}</p>
      <p className="note">The signal here is simulated. The detector really runs on it.</p>
    </div>
  );
}
