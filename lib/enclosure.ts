/** Simplified geometry for a glass shower enclosure. All lengths in millimetres. */

export type Style = "alcove" | "corner" | "cabin";
export type Config = { style: Style; width: number; depth: number; height: number };
export type Panel = { id: string; kind: "door" | "fixed" | "side"; width: number; height: number };

export const limits = {
  width: { min: 700, max: 1800, step: 10 },
  depth: { min: 700, max: 1200, step: 10 },
  height: { min: 1800, max: 2200, step: 10 },
} as const;

export const initialConfig: Config = { style: "corner", width: 1200, depth: 900, height: 2000 };

const GLASS_THICKNESS = 8;
const GLASS_DENSITY = 2500; // kg per cubic metre
const WIDEST_DOOR_ALONE = 1000;
const TWO_HINGE_LIMIT = 40; // kg

const area = (p: Panel) => (p.width * p.height) / 1e6;
const weight = (squareMetres: number) => squareMetres * (GLASS_THICKNESS / 1000) * GLASS_DENSITY;

export function solve({ style, width, depth, height }: Config) {
  const door = width <= WIDEST_DOOR_ALONE ? width : Math.min(900, Math.max(600, Math.round(width / 20) * 10));
  const panels: Panel[] = [{ id: "door", kind: "door", width: door, height }];
  if (door < width) panels.push({ id: "fixed", kind: "fixed", width: width - door, height });
  if (style !== "alcove") panels.push({ id: "side-right", kind: "side", width: depth, height });
  if (style === "cabin") panels.push({ id: "side-left", kind: "side", width: depth, height });

  const glassArea = panels.reduce((sum, p) => sum + area(p), 0);
  const doorWeight = weight(area(panels[0]));
  return {
    panels,
    door,
    fixed: width - door,
    glassArea,
    glassWeight: weight(glassArea),
    doorWeight,
    hinges: doorWeight > TWO_HINGE_LIMIT ? 3 : 2,
  };
}
