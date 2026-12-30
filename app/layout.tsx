import type { Metadata, Viewport } from "next";
import { Archivo } from "next/font/google";
import { ViewTransition } from "react";
import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import { person } from "@/lib/portfolio";
import "./globals.css";

const archivo = Archivo({ subsets: ["latin"], axes: ["wdth"], variable: "--font-archivo" });

const description =
  "Harshil Patel builds web software and AI tools in Hof, Germany. Try working versions of the projects: a shower enclosure configurator, blink-controlled Tetris and a question-answering search.";

export const metadata: Metadata = {
  metadataBase: new URL("https://harshil07.in"),
  title: { default: "Harshil Patel, web and AI developer", template: "%s | Harshil Patel" },
  description,
  openGraph: { type: "website", locale: "en_US", siteName: "Harshil Patel" },
  twitter: { card: "summary_large_image", creator: "@ItsHpLOL" },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#cfe5dd" },
    { media: "(prefers-color-scheme: dark)", color: "#0e3a32" },
  ],
};

const personSchema = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: person.name,
  url: "https://harshil07.in",
  jobTitle: "Web Developer",
  alumniOf: ["Hochschule Hof", "Parul Institute of Technology"].map((name) => ({ "@type": "EducationalOrganization", name })),
  sameAs: person.links.map((l) => l.url),
};

// Runs before first paint so a saved theme never flashes the wrong colours.
const applySavedTheme = `try{const t=localStorage.getItem("theme");if(t==="light"||t==="dark")document.documentElement.dataset.theme=t}catch{}`;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={archivo.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: applySavedTheme }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(personSchema) }} />
      </head>
      <body>
        <a className="skip" href="#content">Skip to content</a>
        <Header />
        <ViewTransition>
          <main id="content">{children}</main>
        </ViewTransition>
        <Footer />
      </body>
    </html>
  );
}
