"use client";
import { useState } from "react";
import { person } from "@/lib/portfolio";

export function CopyEmail() {
  const [status, setStatus] = useState("");
  async function copy() {
    try {
      await navigator.clipboard.writeText(person.email);
      setStatus("Address copied");
    } catch {
      setStatus("Couldn't copy. Select the address instead.");
    }
  }
  return (
    <p className="copy-email">
      <a href={`mailto:${person.email}`}>{person.email}</a>
      <button type="button" className="button quiet" onClick={copy}>
        Copy address
      </button>
      <span role="status">{status}</span>
    </p>
  );
}
