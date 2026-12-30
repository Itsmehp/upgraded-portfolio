import type { Metadata } from "next";
import Link from "next/link";
import { ProjectVisual } from "@/components/project-visual";
import { earlyWork, projects } from "@/lib/portfolio";

export const metadata: Metadata = {
  title: "Work",
  description: "Projects by Harshil Patel: a glass enclosure quote system, blink-controlled Tetris, PDF question answering, and client websites.",
  alternates: { canonical: "/projects" },
};

export default function Projects() {
  return (
    <div className="page">
      <h1>Work</h1>
      <ul className="work-list">
        {projects.map((p, i) => (
          <li key={p.slug}>
            <Link href={`/projects/${p.slug}`} tabIndex={-1} aria-hidden="true">
              <ProjectVisual project={p} priority={i === 0} />
            </Link>
            <div>
              <h2><Link href={`/projects/${p.slug}`}>{p.name}</Link></h2>
              <p>{p.summary}</p>
              <p className="aside">{p.role}</p>
            </div>
          </li>
        ))}
      </ul>
      <section className="early" aria-labelledby="early-title">
        <h2 id="early-title">Where I started</h2>
        <p>Small React apps from when I was learning. They still run.</p>
        <ul>
          {earlyWork.map((w) => (
            <li key={w.url}><a href={w.url}>{w.name}</a>, {w.note}</li>
          ))}
        </ul>
      </section>
    </div>
  );
}
