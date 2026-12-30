"use client";
import { type CSSProperties, type ReactNode, useEffect, useId, useRef, useState } from "react";
import { type Config, type Style, initialConfig, limits, solve } from "@/lib/enclosure";
import type { createEnclosureScene } from "@/lib/enclosure-scene";
import { useIsDark } from "@/lib/use-theme";
import { EnclosureDrawing } from "./enclosure-drawing";

type Scene = Awaited<ReturnType<typeof createEnclosureScene>>;

const styles: { value: Style; label: string }[] = [
  { value: "alcove", label: "Alcove" },
  { value: "corner", label: "Corner" },
  { value: "cabin", label: "U-shape" },
];
const number = new Intl.NumberFormat("en", { maximumFractionDigits: 1, minimumFractionDigits: 1 });

/** `children` sits beside the 3D view and can react to --stretch, which follows the width. */
export function Configurator({ children, className = "" }: { children?: ReactNode; className?: string }) {
  const [config, setConfig] = useState<Config>(initialConfig);
  const [ready, setReady] = useState(false);
  const dark = useIsDark();
  const host = useRef<HTMLDivElement>(null);
  const widthLabel = useRef<HTMLSpanElement>(null);
  const depthLabel = useRef<HTMLSpanElement>(null);
  const heightLabel = useRef<HTMLSpanElement>(null);
  const scene = useRef<Scene>(null);
  const latest = useRef({ config, dark });
  const id = useId();
  const result = solve(config);

  useEffect(() => {
    latest.current = { config, dark };
    scene.current?.update(config);
  }, [config, dark]);
  useEffect(() => scene.current?.setTheme(dark), [dark]);

  useEffect(() => {
    let cancelled = false;
    const element = host.current!;
    const start = async () => {
      try {
        const lib = await import("@/lib/enclosure-scene");
        if (cancelled) return;
        const labels = { width: widthLabel.current, depth: depthLabel.current, height: heightLabel.current };
        const made = await lib.createEnclosureScene(element, labels, latest.current.config, latest.current.dark);
        if (cancelled) return made.dispose();
        scene.current = made;
        made.update(latest.current.config);
        setReady(true);
      } catch {
        // No usable GPU: the line drawing stays and every control still works.
      }
    };
    const visible = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      visible.disconnect();
      void start();
    });
    visible.observe(element);
    return () => {
      cancelled = true;
      visible.disconnect();
      scene.current?.dispose();
      scene.current = null;
    };
  }, []);

  const { min, max } = limits.width;
  const stretch = 62 + ((config.width - min) / (max - min)) * 63;
  const set = (change: Partial<Config>) => setConfig((c) => ({ ...c, ...change }));

  return (
    <div className={`configurator ${className}`} style={{ "--stretch": `${stretch}%` } as CSSProperties}>
      {children}
      <div className="stage" data-ready={ready} ref={host}>
        <EnclosureDrawing config={config} />
        <span className="ruler" ref={widthLabel} aria-hidden="true">{config.width} mm</span>
        <span className="ruler" ref={depthLabel} aria-hidden="true">{config.depth} mm</span>
        <span className="ruler" ref={heightLabel} aria-hidden="true">{config.height} mm</span>
      </div>
      <form className="controls" onSubmit={(e) => e.preventDefault()} aria-label="Shower enclosure size">
        <fieldset className="segments">
          <legend className="sr-only">Style</legend>
          {styles.map((s) => (
            <label key={s.value}>
              <input type="radio" name={`${id}-style`} checked={config.style === s.value} onChange={() => set({ style: s.value })} />
              <span>{s.label}</span>
            </label>
          ))}
        </fieldset>
        <div className="sliders">
          {(["width", "depth", "height"] as const).map((key) => (
            <label key={key} className="slider">
              <span>{key[0].toUpperCase() + key.slice(1)}</span>
              <output>{config[key]} mm</output>
              <input
                type="range"
                {...limits[key]}
                value={config[key]}
                aria-valuetext={`${config[key]} millimetres`}
                onChange={(e) => set({ [key]: Number(e.target.value) })}
                style={{ "--fill": `${((config[key] - limits[key].min) / (limits[key].max - limits[key].min)) * 100}%` } as CSSProperties}
              />
            </label>
          ))}
        </div>
        <dl className="readout">
          <div><dt>Door</dt><dd>{result.door} mm</dd></div>
          <div><dt>Fixed panel</dt><dd>{result.fixed ? `${result.fixed} mm` : "None"}</dd></div>
          <div><dt>Glass</dt><dd>{number.format(result.glassArea)} m²</dd></div>
          <div><dt>Weight</dt><dd>{number.format(result.glassWeight)} kg</dd></div>
          <div><dt>Hinges</dt><dd>{result.hinges}</dd></div>
        </dl>
        <p className="note">A simplified sketch with 8 mm glass, not the rules used in the real quote system.</p>
      </form>
    </div>
  );
}
