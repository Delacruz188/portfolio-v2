// All the copy on the site lives here.

export const email = "delacruzc410@gmail.com";
export const phone = { label: "+52 999 396 5989", href: "tel:+529993965989" };
export const github = "https://github.com/Delacruz188";

export const nav = [
  ["experience", "Experience"],
  ["work", "Work"],
  ["ai", "AI projects"],
  ["contact", "Contact"],
];

export const questions = [
  ["What are you doing now?", "Technical lead at CBQA Solutions"],
  ["How long have you done this?", "5+ years of enterprise web apps"],
  ["Do you build with AI?", "Yes, see Avenor and Context Hub"],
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
    id: "moss",
    name: "Software engineer",
    short: "Front end and AI",
    copy: "I build web products in React and TypeScript, with design patterns, tests and a clean path to production.",
    where: ["CBQA website", "TB006", "Accenture"],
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
      ["Projects", "Six, listed below"],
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
    name: "TB006",
    what: "Platform connecting Alzheimer patients with certified doctors authorized to distribute treatment.",
    did: "Built custom modules and more accessible interactions, and turned stakeholder meetings into technical requirements.",
    tech: "WordPress, custom modules, accessibility",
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
