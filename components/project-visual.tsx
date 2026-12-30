import Image from "next/image";
import { ViewTransition } from "react";
import { initialConfig } from "@/lib/enclosure";
import type { Project } from "@/lib/portfolio";
import { BlinkTrace } from "./blink-trace";
import { EnclosureDrawing } from "./enclosure-drawing";

const art: Record<string, () => React.ReactNode> = {
  "shower-enclosure-quote-system": () => <EnclosureDrawing config={initialConfig} />,
  "blink-controlled-tetris": () => <BlinkTrace />,
  "pdf-question-answering": () => (
    <svg viewBox="0 0 800 500" aria-hidden="true">
      <rect x="250" y="50" width="300" height="400" rx="10" className="sheet" />
      {[95, 125, 155, 185, 215, 245, 275, 305, 335, 365, 395].map((y, i) => (
        <rect key={y} x="285" y={y} width={[230, 210, 225, 120, 230, 218, 230, 150, 222, 230, 90][i]} height="12" rx="6" className={i > 3 && i < 8 ? "found" : "text"} />
      ))}
    </svg>
  ),
  deutschlich: () => (
    <div className="flashcard" lang="de" aria-hidden="true">
      <span>die Dusche</span>
      <span lang="en">the shower</span>
    </div>
  ),
};

export function ProjectVisual({ project, priority = false }: { project: Project; priority?: boolean }) {
  return (
    <ViewTransition name={`visual-${project.slug}`} share="morph" default="none">
      <div className={`visual visual-${project.image ? "photo" : project.slug}`}>
        {project.image ? <Image src={project.image.src} alt={project.image.alt} width={1440} height={900} priority={priority} /> : art[project.slug]?.()}
      </div>
    </ViewTransition>
  );
}
