// All the copy on the site lives here.

export const email = "delacruzc410@gmail.com";
export const phone = { label: "+52 999 396 5989", href: "tel:+529993965989" };
export const github = "https://github.com/Delacruz188";

export const nav = [
  ["verity", "Verity"],
  ["experience", "Experience"],
  ["work", "Work"],
  ["ai", "AI"],
  ["contact", "Contact"],
];

export const questions = [
  ["What are you doing now?", "Technical lead at CBQA Solutions"],
  ["How long have you done this?", "5+ years of enterprise web apps"],
  ["Do you build with AI?", "Yes. Start with Verity"],
  ["Which languages do you speak?", "Spanish, native. English, C1"],
];

export const roles = [
  {
    id: "stone",
    name: "Product and analysis",
    short: "Specs that developers can use",
    copy: "When the build needs it, I also talk to the client, map the workflow and write the technical spec.",
    where: ["IDP", "KYB", "IMS"],
    uses: "Discovery, workflows, mockups, estimates",
  },
  {
    id: "navy",
    name: "Software engineer",
    short: "Front end and AI",
    copy: "I build web products in React and TypeScript, with design patterns, tests and a clean path to production.",
    where: ["Verity", "CBQA website", "Accenture"],
    uses: "React, TypeScript, Next.js, Tailwind CSS, AWS",
  },
  {
    id: "graphite",
    name: "Tech lead",
    short: "Architecture and the team",
    copy: "I help choose the architecture, estimate the work and guide developers from spec to delivery.",
    where: ["KYB", "IMS", "CBQA website"],
    uses: "Architecture, Git, Scrum, AI-assisted workflows",
  },
];

export const verity = {
  pitch: "My flagship. A recruiting platform where AI interviews candidates and backs every score with their own words. A person always decides. Today it’s a working MVP, running locally on synthetic data.",
  figures: [
    [37, "features in the MVP"],
    [328, "integration tests"],
    [30, "browser scenarios"],
    [140, "database migrations"],
  ],
  flow: [
    ["Create the job", "AI drafts the opening, questions and rubric from a document or a chat. A person approves each part."],
    ["Interview", "Questions adapt to each answer, and code exercises run right in the browser."],
    ["Report", "Each score cites what the candidate actually said or wrote."],
    ["Decide", "A person compares and chooses. The candidate gets feedback."],
  ],
  hood: [
    ["Quotes the model can’t invent", "The model only picks evidence IDs, and the server checks every quote. No evidence, no score."],
    ["Candidate code stays off the server", "It runs in an isolated iframe and Web Worker, with QuickJS for JavaScript and TypeScript, and Pyodide for Python."],
    ["Every company in its own lane", "PostgreSQL row-level security, roles and an audit trail keep tenants apart."],
    ["AI on a budget", "Each call reserves its cost before it runs, under a fixed spending cap."],
  ],
  notes: [
    ["Front end", "Next.js 16, React 19, TypeScript, Tailwind CSS 4"],
    ["Back end", "Fastify, Zod, Drizzle, PostgreSQL, Supabase, pg-boss"],
    ["AI", "OpenAI with structured output, embeddings, OCR in an offline Docker container"],
    ["Tests", "Vitest, Playwright and axe for accessibility"],
    ["Method", "Spec-driven, built with AI coding agents. I own the product and approve its decisions"],
    ["Stage", "Not in production yet. Hosting, legal review and external security testing come next"],
  ],
};

export const jobs = [
  {
    year: "2022",
    from: [2022, 10],
    title: "Front-end engineer, Accenture",
    copy: "Built the client-side app where administrators register payment methods and control settings, with design patterns and tests so the code would last.",
    facts: [
      ["Until", "May 2025"],
      ["Effectiveness, measured by the client", "99.6%"],
      ["Stack", "React, TypeScript, Next.js"],
    ],
    img: "payments",
    alt: "A robot placing a payment card into a wall-sized settings panel",
  },
  {
    year: "2023",
    from: [2023, 5],
    title: "Professor, Universidad Tecnológica Metropolitana",
    copy: "Alongside Accenture, I taught students with no prior experience until they could deliver full-stack projects of their own.",
    facts: [
      ["Until", "December 2024"],
      ["Taught", "Web development, project management, programming"],
      ["Student projects", "React, Node.js, Express, MongoDB, MySQL"],
    ],
    img: "classroom",
    alt: "A robot teacher pointing at a component tree on a chalkboard in front of three students",
  },
  {
    year: "2025",
    from: [2025, 5],
    title: "Technical lead, CBQA Solutions",
    copy: "I build and lead web products, from architecture to delivery, and step into analysis or product work when a project needs it.",
    facts: [
      ["Until", "Today"],
      ["Projects", "Five, listed below"],
      ["Focus", "React, Next.js, RAG, OCR, semantic search"],
    ],
    img: "planning",
    alt: "Three robots around a table at night, reviewing wireframes under a lamp",
  },
];

export const background = [
  ["Degree", "Virtual Environments and Digital Business, Universidad Tecnológica Metropolitana"],
  ["Languages", "Spanish (native) and English (C1)"],
];

export const projects = [
  {
    name: "CBQA website",
    what: "The company’s corporate site, redesigned to be minimal and easy to maintain.",
    did: "Led the design and development, and still improve its scalability and security in production.",
    tech: "React, Next.js, Tailwind CSS, AWS Amplify, CloudFront, WAF",
  },
  {
    name: "IDP",
    what: "Intelligent document processing that answers from a company’s own files.",
    did: "As analyst and product owner, wrote the technical specs for the AI flow and validated its integrations.",
    tech: "RAG, LLMs, OCR, chunking, embeddings, vector databases",
  },
  {
    name: "KYB",
    what: "Compliance platform that monitors SAT watchlists, assesses client risk and manages legal cases.",
    did: "Front-end tech lead from discovery to delivery: technical requirements, interactive mockups and guidance for the developers.",
    tech: "Front-end leadership, role-based access control",
  },
  {
    name: "IMS",
    what: "Inventory management system organized into clear, user-centered modules.",
    did: "Defined architecture, processes and estimates, led product direction and brought in AI-assisted design tools.",
    tech: "Architecture, UX/UI, AI-assisted prototyping",
  },
  {
    name: "GearVision",
    what: "Analytics for decisions across manufacturing operations.",
    did: "Integrated the analytics and visualization features, and directed the UX and visual design.",
    tech: "Data visualization, interface design",
  },
];

// x, y: where the part sits in exploded.webp (0 to 1), from art/robot.py's anchors.json.
// at: vertical position of the label, in % of the diagram.
export const avenorParts = [
  { side: "right", x: 0.598, y: 0.103, at: 7, name: "Document chat", copy: "Ask one file or a whole collection a question, in plain language." },
  { side: "left", x: 0.435, y: 0.249, at: 30, name: "Source traceability", copy: "Every answer links back to the document it came from." },
  { side: "right", x: 0.613, y: 0.35, at: 25, name: "RAG and agents", copy: "Retrieval feeds the language model, with agents specialized by industry." },
  { side: "left", x: 0.418, y: 0.486, at: 48, name: "Semantic memory", copy: "Search by meaning. Embeddings persist, so files aren’t re-read for every question." },
  { side: "right", x: 0.807, y: 0.585, at: 43, name: "Human in the loop", copy: "A person reviews the result when precision matters most." },
  { side: "right", x: 0.602, y: 0.599, at: 61, name: "OCR and extraction", copy: "Reads PDFs, images and text, then fills the fields your template asks for." },
  { side: "left", x: 0.399, y: 0.732, at: 70, name: "Knowledge management", copy: "Folders, tags and metadata keep every collection in order." },
  { side: "right", x: 0.645, y: 0.893, at: 82, name: "Reporting", copy: "Structured reports, exported to PDF and Excel." },
];

// The render split into parts: [x0, y0, x1, y1] as fractions, and how far (in % of
// the image) each part travels back to look assembled.
export const robotParts = [
  { box: [0.36, 0.43, 0.64, 0.54], x: 0, y: -3.0 },
  { box: [0.36, 0.55, 0.64, 0.625], x: 0, y: -8.5 },
  { box: [0.3, 0.63, 0.7, 0.845], x: 0, y: -11.7 },
  { box: [0.3, 0.845, 0.7, 1], x: 0, y: -14.5 },
  { box: [0.3, 0.206, 0.7, 0.276], x: 0, y: 11.7 },
  { box: [0.367, 0.276, 0.633, 0.43], x: 0, y: 10.7 },
  { box: [0, 0.28, 0.367, 0.625], x: 5, y: 10.5 },
  { box: [0.633, 0.28, 1, 0.625], x: -5, y: 10.5 },
  { box: [0.25, 0, 0.75, 0.206], x: 0, y: 15.0 },
];

export const briefings = [
  { id: "frontend", name: "Front end", gets: ["Screens and states", "Interactions", "Validations"] },
  { id: "backend", name: "Back end", gets: ["Business rules", "API contracts", "Permissions and storage"] },
  { id: "qa", name: "QA", gets: ["Test scenarios", "Acceptance criteria", "Regressions"] },
  { id: "product", name: "Product owner", gets: ["Scope", "Dependencies and risks", "Business goals"] },
];

export const pipeline = [
  ["GitHub Actions", "notices that a spec or an epic changed"],
  ["AWS Bedrock", "compares versions and works out who is affected"],
  ["Amazon SES", "emails each role the part that concerns them"],
];

export const dayJob = [
  ["Specs before code", "I promote spec-driven development and write context files, so AI helps with analysis, audits and tests without guessing the rules."],
  ["Mockups in the first meeting", "I turn early requirements into branded, clickable mockups. Clients see the product sooner and the team estimates from something real."],
  ["One language for everyone", "I translate between clients, leadership and developers, and use AI to turn those conversations into scope, flows and proposals."],
];
