import { person } from "@/lib/portfolio";
import { CopyEmail } from "./copy-email";

export function Footer() {
  return (
    <footer className="site-footer">
      <div>
        <h2>Have something that needs measuring, building or fixing?</h2>
        <CopyEmail />
      </div>
      <ul>
        {person.links.map((l) => (
          <li key={l.url}>
            <a href={l.url} rel="me noopener">
              {l.label}
            </a>
          </li>
        ))}
      </ul>
    </footer>
  );
}
