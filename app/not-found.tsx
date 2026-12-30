import Link from "next/link";

export default function NotFound() {
  return (
    <div className="page">
      <header>
        <h1>No page here</h1>
        <p className="lead">The address may be mistyped, or the page was removed when this site was rebuilt.</p>
        <Link href="/projects" className="button">See all work</Link>
      </header>
    </div>
  );
}
