import { type Config, solve } from "@/lib/enclosure";

/** Line drawing of the same geometry. Shown before the 3D view loads, or instead of it. */
export function EnclosureDrawing({ config, title }: { config: Config; title?: string }) {
  const { door, fixed } = solve(config);
  const { width: w, depth: d, height: h, style } = config;
  const at = (x: number, y: number, z: number) => `${(x * 0.9 - z * 0.55).toFixed(1)},${(-y + x * 0.2 + z * 0.35).toFixed(1)}`;
  const quad = (...p: [number, number, number][]) => p.map((c) => at(...c)).join(" ");
  const top = h + 200;
  return (
    <svg className="drawing" viewBox="-900 -2500 2800 3500" role={title ? "img" : undefined} aria-label={title} aria-hidden={title ? undefined : true}>
      <polygon className="wall" points={quad([0, 0, 0], [w, 0, 0], [w, top, 0], [0, top, 0])} />
      {style !== "cabin" && <polygon className="wall" points={quad([0, 0, 0], [0, 0, d], [0, top, d], [0, top, 0])} />}
      <polygon className="tray" points={quad([0, 0, 0], [w, 0, 0], [w, 0, d], [0, 0, d])} />
      {style === "cabin" && <polygon className="glass" points={quad([0, 0, 0], [0, 0, d], [0, h, d], [0, h, 0])} />}
      {style !== "alcove" && <polygon className="glass" points={quad([w, 0, 0], [w, 0, d], [w, h, d], [w, h, 0])} />}
      <polygon className="glass" points={quad([0, 0, d], [door, 0, d], [door, h, d], [0, h, d])} />
      {fixed > 0 && <polygon className="glass" points={quad([door, 0, d], [w, 0, d], [w, h, d], [door, h, d])} />}
      <polyline className="handle" points={quad([door - 80, h / 2 - 160, d], [door - 80, h / 2 + 160, d])} />
    </svg>
  );
}
