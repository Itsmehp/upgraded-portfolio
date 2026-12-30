export const person = {
  name: "Harshil Patel",
  email: "harshil.hpz@gmail.com",
  location: "Hof, Germany",
  links: [
    { label: "GitHub", url: "https://github.com/Itsmehp" },
    { label: "LinkedIn", url: "https://www.linkedin.com/in/harshil-patel-027715211/" },
    { label: "Instagram", url: "https://www.instagram.com/hey.its.hp/" },
    { label: "X", url: "https://twitter.com/ItsHpLOL" },
  ],
};

export type Project = {
  slug: string;
  name: string;
  summary: string;
  role: string;
  stack: string[];
  links: { label: string; url: string }[];
  image?: { src: string; alt: string };
  demo?: "enclosure" | "blink" | "ask";
  story: { heading: string; text: string; chart?: "motor-imagery" }[];
};

export const projects: Project[] = [
  {
    slug: "shower-enclosure-quote-system",
    name: "Shower enclosure quotes",
    summary: "Complete quotes for made-to-measure glass showers, which customers can sign online.",
    role: "Master's thesis, then full-time work, at EMC2 in Hof",
    stack: [],
    links: [],
    demo: "enclosure",
    story: [
      {
        heading: "The problem",
        text: "A glass enclosure is made to fit one bathroom, so every quote is different. A few millimetres of error and the glass doesn't fit.",
      },
      {
        heading: "What it changes",
        text: "The team can put together a complete quote and send it to the customer, who reads and signs it online. That makes the process faster and helps the company keep its customers.",
      },
      {
        heading: "What you see here",
        text: "The system belongs to the company, so its workings aren't shown. The enclosure above is a separate sketch I made for this site.",
      },
    ],
  },
  {
    slug: "blink-controlled-tetris",
    name: "Control by EEG headset",
    summary:
      "Blinks rotate the pieces in Tetris, and a trained classifier tries to tell whether someone is thinking left or right.",
    role: "Project lead and developer, team of four",
    stack: ["Python", "NumPy", "SciPy", "OpenBCI", "OpenViBE", "UDP", "LSL"],
    links: [{ label: "Code on GitHub", url: "https://github.com/Itsmehp/eeg-robotics" }],
    demo: "blink",
    story: [
      {
        heading: "Playing Tetris with a headset",
        text: "Blinking produces a sharp spike on the two forehead electrodes, FP1 and FP2. We read them with an OpenBCI Ultracortex Mark IV headset and a Cyton board. A short calibration sets a baseline for each person, and spikes well above it count as blinks. A blink rotates the piece, and moving the head steers it.",
      },
      {
        heading: "Training it on left and right",
        text: "Motor imagery means imagining a movement instead of making it. An arrow appeared on screen, and the person wearing the headset concentrated on that hand, 20 times for each side in random order. Clenching that fist made it easier to concentrate, so this wasn't purely imagined movement. From eight electrodes we kept the 8 to 30 Hz range, where imagined movement shows up, used common spatial patterns to find what separated the two sides, and trained a linear classifier on it.",
      },
      {
        heading: "What it got right",
        text: "In live testing the classifier recognised right far more often than left. Overall it was correct 58% of the time, and guessing would give 50%. That is a hint of a signal, not something you could steer with yet.",
        chart: "motor-imagery",
      },
      {
        heading: "What we noticed",
        text: "Recording conditions mattered as much as the model. With Wi-Fi switched on, some channels stopped giving usable data. We kept the board about a metre from its receiver and recorded in a closed, quiet room, because people moving nearby made it hard to concentrate. The spiky electrodes start to hurt after about ten minutes and one training run takes seven, which limits how much you can record in one sitting.",
      },
      {
        heading: "Why left was harder",
        text: "We had three suspects: noise in the left-hand recordings, electrodes that sat better for right-hand signals, and the wearer's dominant hand. We didn't have the data to tell which one it was.",
      },
    ],
  },
  {
    slug: "pdf-question-answering",
    name: "Ask a PDF",
    summary:
      "Answers questions about a PDF with a language model running on your own computer, and cites the page it used.",
    role: "Personal project",
    stack: ["Python", "LangChain", "Ollama", "Chroma", "Chainlit"],
    links: [{ label: "Code on GitHub", url: "https://github.com/Itsmehp/rag-ollama-bot" }],
    demo: "ask",
    story: [
      {
        heading: "How it works",
        text: "The document is split into passages and each one is turned into an embedding. A question pulls up the closest passages, and a local model writes the answer from those passages only.",
      },
      {
        heading: "What running locally means",
        text: "Nothing leaves the machine, so it works for documents you wouldn't upload to someone else's service. Citing the source page makes a wrong answer easy to catch.",
      },
    ],
  },
  {
    slug: "deutschlich",
    name: "Deutschlich",
    summary:
      "A German vocabulary trainer that brings each word back just before you would forget it.",
    role: "Personal project",
    stack: ["Next.js", "TypeScript", "PostgreSQL", "Prisma", "OpenAI API"],
    links: [{ label: "Code on GitHub", url: "https://github.com/Itsmehp/deutschlich" }],
    story: [
      {
        heading: "What it does",
        text: "You collect words into categories and study them as words or inside sentences. Reviews are scheduled with SM-2, the spaced repetition algorithm behind many flashcard apps.",
      },
      {
        heading: "How it's built",
        text: "A Next.js app with user accounts, a PostgreSQL database accessed through Prisma, and tests around the scheduling algorithm.",
      },
    ],
  },
  {
    slug: "ehservices",
    name: "EHservices",
    summary: "Website for a small digital studio in Germany, in German and English.",
    role: "Full-stack developer, responsible for design and development",
    stack: ["Astro", "TypeScript", "Resend", "Vercel"],
    links: [{ label: "Visit ehservices.eu", url: "https://www.ehservices.eu" }],
    image: { src: "/work/ehservices.webp", alt: "EHservices home page with the studio's headline and a button to request a quote" },
    story: [
      {
        heading: "The studio",
        text: "EHservices designs websites, builds software and maintains sites for small and medium businesses. I do the design and development, from the first sketch to running the finished site.",
      },
      {
        heading: "How it's built",
        text: "The pages are built with Astro, and visitors can switch between German and English at any point. Enquiries from the contact form are checked, then sent by email without being stored in a database.",
      },
      {
        heading: "Privacy and security",
        text: "There are no analytics or marketing cookies, and the fonts come from the site itself. A strict content security policy stops the pages from running scripts from anywhere else.",
      },
    ],
  },
  {
    slug: "meru-engineers",
    name: "Meru Engineers",
    summary: "Website for a flexible packaging manufacturer in Vadodara, India.",
    role: "Client work",
    stack: [],
    links: [{ label: "Visit meruengineers.com", url: "https://meruengineers.com" }],
    image: { src: "/work/meruengineers.webp", alt: "Meru Engineers home page showing a printing press on the factory floor" },
    story: [
      {
        heading: "The site",
        text: "Industrial buyers arrive with a specification in mind, so products, capabilities and the bulk quote request are all one click from the first screen.",
      },
    ],
  },
  {
    slug: "mamta-polyfilms",
    name: "Mamta Polyfilms",
    summary: "Website for a maker of LDPE and HDPE film.",
    role: "Client work",
    stack: ["WordPress", "Elementor"],
    links: [{ label: "Visit mamtapolyfilms.com", url: "https://mamtapolyfilms.com" }],
    image: { src: "/work/mamtapolyfilms.webp", alt: "Mamta Polyfilms home page with a film extrusion machine in the background" },
    story: [
      {
        heading: "The site",
        text: "One page that shows what the company makes, who they are and how to get in touch. It runs on WordPress, so the content can be edited without a developer.",
      },
    ],
  },
];

export const earlyWork = [
  { name: "Food ordering", note: "menu and cart", url: "https://dulcet-travesseiro-77ab7a.netlify.app/" },
  { name: "Investment calculator", note: "yearly growth table", url: "https://inquisitive-sunflower-692c4c.netlify.app/" },
  { name: "Expense tracker", note: "add and filter expenses", url: "https://guileless-concha-eae2cc.netlify.app/" },
  { name: "Course goals", note: "a simple goal list", url: "https://bright-concha-588c4c.netlify.app" },
  { name: "User list", note: "form with validation", url: "https://genuine-maamoul-868ac3.netlify.app/" },
];

export const experience = [
  {
    title: "Full-time developer (Fachkraft für digitale Transformation und Prozessoptimierung)",
    place: "EMC2, Hof, Germany",
    period: "June 2026 to present",
    text: "In my current job I develop and maintain company applications and automate routine work. That includes an online quote calculator, where customers can sign their offers, and automations around the CRM and other daily processes.",
  },
  {
    title: "Master's thesis student",
    place: "EMC2, Hof, Germany",
    period: "August 2025 to January 2026",
    text: "Built a system that prepares quotes for shower enclosures, as the subject of my master's thesis.",
  },
  {
    title: "Freelance web developer",
    place: "Remote",
    period: "2023 to 2024",
    text: "Built responsive websites and web applications for local businesses.",
  },
  {
    title: "Front-end and back-end developer",
    place: "HP Infosys, India",
    period: "2022 to 2023",
    text: "Built and maintained React applications as part of a cross-functional team.",
  },
  {
    title: "Front-end intern",
    place: "Internship",
    period: "2021 to 2022",
    text: "Built static and dynamic pages in HTML, CSS and JavaScript, and learned React alongside.",
  },
];

export const education = [
  { title: "Master's in Artificial Intelligence and Robotics", place: "Hochschule Hof, Germany", period: "Started 2024, thesis completed January 2026" },
  { title: "Bachelor's in Computer Science", place: "Parul Institute of Technology, India", period: "2017 to 2021" },
];

export const skills = [
  { group: "Interfaces", items: ["React", "Next.js", "TypeScript", "JavaScript", "HTML", "CSS", "Tailwind CSS"] },
  { group: "Servers and data", items: ["Node.js", "Express", "PostgreSQL", "Prisma", "Supabase", "Python"] },
  { group: "Shipping and automation", items: ["Git", "Docker", "n8n", "Bitrix", "Claude"] },
];
