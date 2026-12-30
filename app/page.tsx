import Link from "next/link";
import { AskDemo } from "@/components/ask-demo";
import { BlinkDemo } from "@/components/blink-demo";
import { Configurator } from "@/components/configurator";
import { ProjectVisual } from "@/components/project-visual";
import { projects } from "@/lib/portfolio";

const find = (slug: string) => projects.find((p) => p.slug === slug)!;

export default function Home() {
  const more = ["ehservices", "meru-engineers", "mamta-polyfilms", "deutschlich"].map(find);
  return (
    <>
      <section className="hero">
        <Configurator>
          <div className="intro">
            <h1>
              Harshil <br />
              Patel
            </h1>
            <p>
              I build web software that has to fit the real world. For my master&rsquo;s thesis, that meant quoting glass
              shower enclosures to the millimetre. Resize this one.
            </p>
            <Link href="/projects/shower-enclosure-quote-system" className="button">Read about the quote system</Link>
          </div>
        </Configurator>
      </section>

      <section className="band blink-band" aria-labelledby="blink-title">
        <div className="band-text">
          <h2 id="blink-title">Tetris you play by blinking</h2>
          <p>
            A blink shows up as a sharp spike on an EEG headset. I led a team of four that used that spike to rotate the
            falling piece, with no hands involved. We also trained a classifier to tell thinking left from thinking right.
          </p>
          <Link href="/projects/blink-controlled-tetris" className="button quiet">Read about the headset</Link>
        </div>
        <BlinkDemo />
      </section>

      <section className="band ask-band" aria-labelledby="ask-title">
        <div className="band-text">
          <h2 id="ask-title">Answers that show their source</h2>
          <p>
            I built a tool that answers questions about a PDF and cites the page it used. Here the same idea searches this
            site.
          </p>
          <Link href="/projects/pdf-question-answering" className="button quiet">Read about the PDF tool</Link>
        </div>
        <AskDemo />
      </section>

      <section className="band more-band" aria-labelledby="more-title">
        <h2 id="more-title">Also built</h2>
        <ul className="more">
          {more.map((p) => (
            <li key={p.slug}>
              <Link href={`/projects/${p.slug}`}>
                <ProjectVisual project={p} />
                <h3>{p.name}</h3>
              </Link>
              <p>{p.summary}</p>
            </li>
          ))}
        </ul>
        <Link href="/projects" className="button">See all work</Link>
      </section>
    </>
  );
}
