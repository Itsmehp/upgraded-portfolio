"use client";
import { type FormEvent, useState } from "react";
import { person } from "@/lib/portfolio";

export function MessageForm() {
  const [opened, setOpened] = useState(false);
  function open(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const subject = encodeURIComponent(String(data.get("subject")));
    const body = encodeURIComponent(String(data.get("message")).replace(/\r?\n/g, "\r\n"));
    window.location.href = `mailto:${person.email}?subject=${subject}&body=${body}`;
    setOpened(true);
  }
  return (
    <form className="message" onSubmit={open}>
      <label>
        Subject
        <input name="subject" required maxLength={120} autoComplete="off" />
      </label>
      <label>
        Message
        <textarea name="message" required rows={7} maxLength={1500} />
      </label>
      <button className="button">Write email</button>
      <p className="note" role="status">
        {opened
          ? `Send the draft from your email app. If nothing opened, write to ${person.email}.`
          : "This opens a draft in your own email app. Nothing is sent from this page."}
      </p>
    </form>
  );
}
