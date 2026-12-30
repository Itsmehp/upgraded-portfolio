import { education, experience, person, projects, skills } from "./portfolio.ts";

export type Passage = { title: string; text: string; href: string };
export type Hit = Passage & { score: number; terms: string[] };

export const passages: Passage[] = [
  ...projects.flatMap((p) => [
    {
      title: p.name,
      text: `${p.summary} ${p.role}.${p.stack.length ? ` Built with ${p.stack.join(", ")}.` : ""}`,
      href: `/projects/${p.slug}`,
    },
    ...p.story.map((s) => ({ title: `${p.name}: ${s.heading.toLowerCase()}`, text: s.text, href: `/projects/${p.slug}` })),
  ]),
  ...experience.map((e) => ({ title: `${e.title}, ${e.period}`, text: `${e.place}. ${e.text}`, href: "/about#experience" })),
  ...education.map((e) => ({ title: e.title, text: `${e.place}, ${e.period}. Degree and university studies.`, href: "/about#education" })),
  ...skills.map((s) => ({ title: `Skills: ${s.group.toLowerCase()}`, text: `${s.items.join(", ")}.`, href: "/about#skills" })),
  { title: "Contact", text: `Email ${person.email}. Based in ${person.location}.`, href: "/contact" },
];

const STOP = new Set(
  "a about an and any are as at be been by can did do does for from has have he her him his how i in is it its me my of on or she so tell that the their them they this to use used uses using was what when where which who why will with you your harshil patel".split(" "),
);

// Words visitors use, mapped to words the passages use.
const ALIASES: Record<string, string[]> = {
  job: ["developer", "intern", "freelance"], work: ["developer", "client", "freelance"], now: ["current", "present"], automate: ["routine"], automation: ["automate"], hire: ["email", "contact"],
  study: ["university", "degree"], school: ["university"], live: ["based"], reach: ["email", "contact"],
  database: ["postgresql", "prisma"], ai: ["model", "artificial"], llm: ["language", "model", "ollama"], rag: ["passages", "embedding"],
  brain: ["eeg"], german: ["germany"], ml: ["model", "artificial"], frontend: ["react", "interfaces"], backend: ["node.js", "servers"],
};

const stem = (w: string) => (w.length > 4 ? w.replace(/(ies)$/, "y").replace(/(ing|ed|es|s)$/, "") : w);
const words = (text: string) => text.toLowerCase().match(/[a-z0-9äöüß]+(?:\.js)?/g) ?? [];
const tokens = (text: string) => words(text).filter((w) => !STOP.has(w)).map(stem);

const index = passages.map((p) => {
  const list = [...tokens(p.title), ...tokens(p.title), ...tokens(p.text)];
  const counts = new Map<string, number>();
  for (const t of list) counts.set(t, (counts.get(t) ?? 0) + 1);
  return { counts, length: list.length };
});
const averageLength = index.reduce((s, d) => s + d.length, 0) / index.length;

const idf = (term: string) => {
  const df = index.filter((d) => d.counts.has(term)).length;
  return Math.log(1 + (index.length - df + 0.5) / (df + 0.5));
};

/** Okapi BM25 over the passages above. Aliases count for less than typed words. */
export function search(question: string, limit = 3): Hit[] {
  const query = new Map<string, number>();
  for (const w of words(question)) {
    if (STOP.has(w)) continue;
    query.set(stem(w), 1);
    for (const alias of ALIASES[w] ?? ALIASES[stem(w)] ?? []) if (!query.has(stem(alias))) query.set(stem(alias), 0.5);
  }
  return passages
    .map((p, i) => {
      const { counts, length } = index[i];
      const terms: string[] = [];
      let score = 0;
      for (const [term, boost] of query) {
        const tf = counts.get(term);
        if (!tf) continue;
        terms.push(term);
        score += boost * idf(term) * ((tf * 2.2) / (tf + 1.2 * (0.25 + (0.75 * length) / averageLength)));
      }
      return { ...p, score, terms };
    })
    .filter((h) => h.score > 0.6)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
}

/** Splits text so the interface can mark the words that matched. */
export const markMatches = (text: string, terms: string[]) =>
  text.split(/([\p{L}\p{N}]+(?:\.js)?)/u).map((part) => ({ part, match: terms.includes(stem(part.toLowerCase())) }));
