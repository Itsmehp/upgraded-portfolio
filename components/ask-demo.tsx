"use client";
import Link from "next/link";
import { useDeferredValue, useId, useState } from "react";
import { markMatches, search } from "@/lib/retrieval";

const examples = ["What is the thesis about?", "What does he automate?", "Where does he work now?", "Where did he study?"];

export function AskDemo() {
  const [question, setQuestion] = useState(examples[0]);
  const id = useId();
  const asked = useDeferredValue(question.trim());
  const hits = search(asked);
  return (
    <div className="ask">
      <label htmlFor={id}>Ask about me</label>
      <input id={id} type="search" value={question} onChange={(e) => setQuestion(e.target.value)} autoComplete="off" enterKeyHint="search" />
      <ul className="examples" aria-label="Example questions">
        {examples.map((q) => (
          <li key={q}>
            <button type="button" aria-pressed={q === question} onClick={() => setQuestion(q)}>{q}</button>
          </li>
        ))}
      </ul>
      <p className="sr-only" role="status">{asked ? `${hits.length} passages found` : ""}</p>
      {hits.length > 0 && (
        <ol className="passages">
          {hits.map((h) => (
            <li key={h.title}>
              <p>
                {markMatches(h.text, h.terms).map(({ part, match }, i) => (match ? <mark key={i}>{part}</mark> : part))}
              </p>
              <Link href={h.href}>{h.title}</Link>
            </li>
          ))}
        </ol>
      )}
      {hits.length === 0 && (
        <p className="empty">{asked ? "Nothing on this site matches that. Try a skill, a place or a project name." : "Type a question, or pick one above."}</p>
      )}
      <p className="note">This runs the search half only, in your browser. The original hands these passages to a local language model to write the answer.</p>
    </div>
  );
}
