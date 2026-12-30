import type { Metadata } from "next";
import { MessageForm } from "@/components/message-form";
import { person } from "@/lib/portfolio";

export const metadata: Metadata = {
  title: "Contact",
  description: `Email Harshil Patel at ${person.email}.`,
  alternates: { canonical: "/contact" },
};

export default function Contact() {
  return (
    <div className="page contact">
      <header>
        <h1>Contact</h1>
        <p className="lead">Tell me what you need and when you need it. I&rsquo;ll reply by email.</p>
      </header>
      <MessageForm />
    </div>
  );
}
