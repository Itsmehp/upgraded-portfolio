import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AskDemo } from "@/components/ask-demo";
import { BlinkDemo } from "@/components/blink-demo";
import { Configurator } from "@/components/configurator";
import { ProjectVisual } from "@/components/project-visual";
import { MotorImageryChart } from "@/components/motor-imagery-chart";
import { projects } from "@/lib/portfolio";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => projects.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const project = projects.find((p) => p.slug === slug);
  return { title: project?.name, description: project?.summary, alternates: { canonical: `/projects/${slug}` } };
}

const demos = {
  enclosure: <Configurator className="wide" />,
  blink: <BlinkDemo />,
  ask: <AskDemo />,
};

export default async function ProjectPage({ params }: Props) {
  const { slug } = await params;
  const index = projects.findIndex((p) => p.slug === slug);
  if (index < 0) notFound();
  const project = projects[index];
  const next = projects[(index + 1) % projects.length];
  return (
    <article className="page project">
      <header>
        <h1>{project.name}</h1>
        <p className="lead">{project.summary}</p>
      </header>
      {project.demo ? <div className={`demo demo-${project.demo}`}>{demos[project.demo]}</div> : <ProjectVisual project={project} priority />}
      <div className="project-body">
        <dl className="facts">
          <div><dt>Role</dt><dd>{project.role}</dd></div>
          {project.stack.length > 0 && <div><dt>Built with</dt><dd>{project.stack.join(", ")}</dd></div>}
          {project.links.length > 0 && (
            <div>
              <dt>Links</dt>
              {project.links.map((l) => <dd key={l.url}><a href={l.url}>{l.label}</a></dd>)}
            </div>
          )}
        </dl>
        <div className="story">
          {project.story.map((s) => (
            <section key={s.heading}>
              <h2>{s.heading}</h2>
              <p>{s.text}</p>
              {s.chart === "motor-imagery" && <MotorImageryChart />}
            </section>
          ))}
        </div>
      </div>
      <nav className="next" aria-label="Next project">
        <span>Next project</span>
        <Link href={`/projects/${next.slug}`}>{next.name}</Link>
      </nav>
    </article>
  );
}
