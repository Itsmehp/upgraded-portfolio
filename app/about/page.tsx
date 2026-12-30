import type { Metadata } from "next";
import { PrintButton } from "@/components/print-button";
import { education, experience, person, skills } from "@/lib/portfolio";

export const metadata: Metadata = {
  title: "About",
  description: "Harshil Patel is a full-time developer at EMC2 in Hof, Germany. He builds company applications and automates routine work.",
  alternates: { canonical: "/about" },
};

const Entries = ({ items }: { items: { title: string; place: string; period: string; text?: string }[] }) => (
  <ul className="entries">
    {items.map((e) => (
      <li key={e.title}>
        <p className="period">{e.period}</p>
        <div>
          <h3>{e.title}</h3>
          <p className="aside">{e.place}</p>
          {e.text && <p>{e.text}</p>}
        </div>
      </li>
    ))}
  </ul>
);

export default function About() {
  return (
    <div className="page about">
      <header>
        <h1>About</h1>
        <p className="lead">
          I look for work that can be automated or done with fewer steps, then build the software that does it.
          I&rsquo;m a full-time developer at EMC2 in {person.location}, and my master&rsquo;s studies are in Artificial
          Intelligence and Robotics.
        </p>
        <PrintButton />
        <p className="print-only">{person.email}, harshil07.in</p>
      </header>
      <section id="experience"><h2>Experience</h2><Entries items={experience} /></section>
      <section id="education"><h2>Education</h2><Entries items={education} /></section>
      <section id="skills">
        <h2>Skills</h2>
        <dl className="skills">
          {skills.map((s) => (
            <div key={s.group}><dt>{s.group}</dt><dd>{s.items.join(", ")}</dd></div>
          ))}
        </dl>
      </section>
    </div>
  );
}
