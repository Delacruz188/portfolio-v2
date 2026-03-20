import {
  AnimatePresence,
  motion,
} from "framer-motion";
import { useEffect, useState } from "react";

const navItems = [
  { id: "home", label: "Hey" },
  { id: "work", label: "Work" },
  { id: "story", label: "Story" },
  { id: "contact", label: "Chat" },
];

const featuredProjects = [
  {
    name: "IMS",
    title: "Inventory Management System built from module definition to operational traceability",
    category: "Frontend Lead / Product Owner Support / AI Enablement",
    description:
      "Participated from the initial definition of modules, flows, project architecture and frontend stack selection for a supply-chain platform focused on full traceability. Helped shape catalogs, product rules, stock visibility, movement tracking and feature impact analysis so new functionality could be introduced with minimal disruption across the system.",
    accent: "gold",
    stats: [
      "Module and flow definition",
      "Frontend standards and reviews",
      "AI-assisted delivery process",
    ],
  },
  {
    name: "GearVision",
    title: "Manufacturing operations interface with a stronger visual system and analytics clarity",
    category: "UX Strategy / Client Discovery / Visual Design",
    description:
      "Directed the UX and visual design strategy for a platform used in manufacturing environments, building a cleaner and more intuitive interface while collaborating closely with clients on requirements, feasibility, scope and priorities. The result focused on making operational analytics and decision-making easier to understand across the product.",
    accent: "teal",
    stats: [
      "Client-facing requirement sessions",
      "UI cohesion across modules",
      "Analytics for operations teams",
    ],
  },
  {
    name: "TB006",
    title: "Healthcare-oriented platform connecting Alzheimer patients with certified doctors",
    category: "Stakeholder Translation / Accessibility / WordPress Customization",
    description:
      "Led discovery conversations with stakeholders to capture the business vision behind a platform that connected Alzheimer patients with certified doctors authorized to provide treatment. Translated those needs into technical requirements, created custom WordPress modules and improved UI interactions with stronger accessibility and usability in mind.",
    accent: "teal",
    stats: [
      "Stakeholder interviews",
      "Accessible interface improvements",
      "Custom WordPress modules",
    ],
  },
  {
    name: "CBQA",
    title: "Corporate website redesigned as a modern, scalable digital product",
    category: "React / Next.js / AWS / Tailwind",
    description:
      "Led the redesign and development of CBQA's corporate website using React, Next.js and Tailwind CSS, driving a minimalist but high-impact design direction with maintainability in mind. The work continues through iterative improvements around scalability, security and visual polish with AWS Amplify, CloudFront and WAF.",
    accent: "sand",
    stats: [
      "Minimalist product direction",
      "Cloud delivery and security",
      "Continuous visual refinement",
    ],
  },
  {
    name: "Accenture",
    title: "Enterprise frontend delivery with design precision and long-term code quality",
    category: "React / TypeScript / Testing / Design Patterns",
    description:
      "Built administrator-facing client applications for payment-method registration and platform settings while applying design patterns, frontend best practices and testing discipline to keep the codebase durable over time. Delivered Figma implementations with a high level of visual fidelity and maintained a measured effectiveness of 99.6% across implemented features.",
    accent: "gold",
    stats: [
      "Pixel-accurate Figma implementation",
      "Design patterns and code quality",
      "99.6% measured effectiveness",
    ],
  },
];

const careerMoments = [
  {
    period: "2025 - Present",
    role: "Technical Frontend Lead",
    company: "CBQA Solutions",
    copy:
      "Bridging product strategy, frontend architecture and AI-assisted workflows to help teams move with more confidence and precision.",
  },
  {
    period: "2022 - 2025",
    role: "Frontend Engineer",
    company: "Accenture",
    copy:
      "Built reliable client-facing applications, translated pixel-perfect Figma designs into production, and maintained a 99.6% feature effectiveness record.",
  },
  {
    period: "2023 - 2024",
    role: "Professor",
    company: "Universidad Tecnologica Metropolitana",
    copy:
      "Taught project management, React, JavaScript and software fundamentals through a practical full-stack learning approach.",
  },
];

const capabilities = [
  "React & TypeScript",
  "Next.js architecture",
  "Design systems and UX/UI",
  "Performance improvement",
  "Frontend leadership",
  "AI implementation workflows",
];

const rotatingRoles = [
  "Frontend Lead",
  "Software Engineer",
  "TBA",
  "Professor",
  "AI Explorer",
];

const aiHighlights = [
  {
    label: "Development",
    title: "AI used to improve engineering quality, clarity and delivery scale",
    description:
      "A constant part of my work has been researching and implementing AI-supported solutions that improve code quality, readability and long-term scalability across projects. I also promoted Spec Driven Development so developers could produce stronger solutions based on clear specifications defined by project leads, PMs and POs, and created context files that helped AI contribute to code analysis, audits, testing and engineering support tasks.",
    tags: [
      "Higher code quality",
      "Spec Driven Development",
      "AI for audits and testing",
    ],
  },
  {
    label: "Mockups and Sales",
    title: "AI mockups turned early requirements into interactive, sellable product visions",
    description:
      "Used AI tools to generate branded and interactive mockups from client requirements so the team could estimate faster, present stronger sales narratives and give backend and frontend developers a clearer reference for flows before implementation began.",
    tags: [
      "Interactive mockups",
      "Faster estimations",
      "Sales-ready product previews",
    ],
  },
  {
    label: "Technical Business Analyst",
    title: "Bridging non-technical business language with product, leadership and engineering teams",
    description:
      "Worked as a communication bridge between client needs and internal teams, translating non-technical ideas into requirements that PO, CEO, CTO, PM and developers could align on. This included requirement definition, client conversations, doubt resolution, interaction-flow design, module planning, scope alignment and creating visible branded proposals with AI to improve the sales process.",
    tags: [
      "Requirements and scope",
      "Client communication bridge",
      "AI-branded pre-sales assets",
    ],
  },
];

const fadeUp = {
  hidden: { opacity: 0, y: 36 },
  show: (delay = 0) => ({
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.8,
      delay,
      ease: [0.22, 1, 0.36, 1],
    },
  }),
};

function BrowserFrame({ children }) {
  return (
    <div className="browser-shell">
      <div className="browser-bar">
        <div className="traffic-lights" aria-hidden="true">
          <span className="light red" />
          <span className="light yellow" />
          <span className="light green" />
        </div>
        <div className="browser-address">carlosdelacruz.space</div>
        <div className="browser-actions">
          <span />
          <span />
          <span />
        </div>
      </div>
      {children}
    </div>
  );
}

function FloatingNav() {
  return (
    <motion.nav
      className="floating-nav"
      initial={{ opacity: 0, y: -24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7, delay: 0.2 }}
    >
      {navItems.map((item, index) => (
        <a key={item.id} href={`#${item.id}`} className={index === 0 ? "active" : ""}>
          {item.label}
        </a>
      ))}
    </motion.nav>
  );
}

function ProjectCard({ project, index }) {
  return (
    <motion.article
      className={`project-card accent-${project.accent}`}
      variants={fadeUp}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, amount: 0.25 }}
      custom={index * 0.12}
    >
      <div className="project-copy">
        <p className="eyebrow">{project.name}</p>
        <h3>{project.title}</h3>
        <p className="project-category">{project.category}</p>
        <p className="project-description">{project.description}</p>
      </div>
      <div className="project-preview">
        <div className="preview-screen">
          <div className="preview-chip" />
          <div className="preview-lines">
            <span />
            <span />
            <span />
          </div>
        </div>
        <ul className="project-stats">
          {project.stats.map((stat) => (
            <li key={stat}>{stat}</li>
          ))}
        </ul>
      </div>
    </motion.article>
  );
}

export default function App() {
  const [activeRoleIndex, setActiveRoleIndex] = useState(0);

  useEffect(() => {
    const intervalId = window.setInterval(() => {
      setActiveRoleIndex((current) => (current + 1) % rotatingRoles.length);
    }, 1150);

    return () => window.clearInterval(intervalId);
  }, []);

  return (
    <div className="page-shell">
      <div className="desktop-backdrop" />
      <BrowserFrame>
        <FloatingNav />

        <main className="content">
          <section className="hero" id="home">
            <motion.p
              className="intro"
              variants={fadeUp}
              initial="hidden"
              animate="show"
              custom={0.15}
            >
              Frontend specialist, team builder, and product-minded engineer crafting
              polished digital experiences for people and businesses.
            </motion.p>

            <h1 className="hero-title">
              <span className="title-line title-line-primary">
                <span>Carlos</span>
                <span className="role-badge" aria-live="polite">
                  <AnimatePresence mode="wait">
                    <motion.span
                      key={rotatingRoles[activeRoleIndex]}
                      className="role-badge-text"
                      initial={{ opacity: 0, y: 14, filter: "blur(6px)" }}
                      animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                      exit={{ opacity: 0, y: -14, filter: "blur(6px)" }}
                      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                    >
                      {rotatingRoles[activeRoleIndex]}
                    </motion.span>
                  </AnimatePresence>
                </span>
              </span>
              <span className="title-line">De La Cruz</span>
            </h1>

            <motion.div
              className="hero-meta"
              variants={fadeUp}
              initial="hidden"
              animate="show"
              custom={0.42}
            >
              <p>
                5+ years shaping products with React, TypeScript, Next.js, UX systems,
                performance improvements and thoughtful collaboration.
              </p>
              <a href="#work">See selected work</a>
            </motion.div>
          </section>

          <section className="featured-work" id="work">
            <motion.div
              className="section-heading"
              variants={fadeUp}
              initial="hidden"
              whileInView="show"
              viewport={{ once: true, amount: 0.4 }}
            >
              <p className="eyebrow">Selected Work</p>
              <h2>Detailed project stories where product thinking and frontend execution meet.</h2>
            </motion.div>

            <div className="projects-grid">
              {featuredProjects.map((project, index) => (
                <ProjectCard key={project.name} project={project} index={index} />
              ))}
            </div>
          </section>

          <section className="story-section" id="story">
            <motion.div
              className="story-panel"
              variants={fadeUp}
              initial="hidden"
              whileInView="show"
              viewport={{ once: true, amount: 0.3 }}
            >
              <div className="story-copy">
                <p className="eyebrow">Story</p>
                <h2>
                  A frontend lead with backend roots, product instinct and a strong bias
                  for clarity.
                </h2>
                <p>
                  My path has included fullstack delivery, frontend specialization,
                  technical leadership, teaching and stakeholder communication. I enjoy
                  translating complex business needs into interfaces and systems that feel
                  intuitive, scalable and clean.
                </p>
              </div>

              <div className="capability-cloud">
                {capabilities.map((item, index) => (
                  <motion.span
                    key={item}
                    initial={{ opacity: 0, scale: 0.8 }}
                    whileInView={{ opacity: 1, scale: 1 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.45, delay: index * 0.06 }}
                  >
                    {item}
                  </motion.span>
                ))}
              </div>
            </motion.div>

            <div className="timeline">
              {careerMoments.map((moment, index) => (
                <motion.article
                  key={`${moment.company}-${moment.period}`}
                  className="timeline-card"
                  variants={fadeUp}
                  initial="hidden"
                  whileInView="show"
                  viewport={{ once: true, amount: 0.3 }}
                  custom={index * 0.1}
                >
                  <p className="eyebrow">{moment.period}</p>
                  <h3>{moment.role}</h3>
                  <strong>{moment.company}</strong>
                  <p>{moment.copy}</p>
                </motion.article>
              ))}
            </div>
          </section>

          <section className="ai-section">
            <motion.div
              className="section-heading ai-heading"
              variants={fadeUp}
              initial="hidden"
              whileInView="show"
              viewport={{ once: true, amount: 0.35 }}
            >
              <p className="eyebrow">AI Implementations</p>
              <h2>
                Research, delivery systems and business communication enhanced with
                practical AI workflows.
              </h2>
            </motion.div>

            <div className="ai-grid">
              {aiHighlights.map((item, index) => (
                <motion.article
                  key={item.label}
                  className="ai-card"
                  variants={fadeUp}
                  initial="hidden"
                  whileInView="show"
                  viewport={{ once: true, amount: 0.25 }}
                  custom={index * 0.1}
                >
                  <div className="ai-card-header">
                    <p className="eyebrow">{item.label}</p>
                    <div className="ai-orb" aria-hidden="true" />
                  </div>
                  <h3>{item.title}</h3>
                  <p>{item.description}</p>
                  <ul className="project-stats ai-tags">
                    {item.tags.map((tag) => (
                      <li key={tag}>{tag}</li>
                    ))}
                  </ul>
                </motion.article>
              ))}
            </div>
          </section>

          <section className="contact-section" id="contact">
            <motion.div
              className="contact-card"
              variants={fadeUp}
              initial="hidden"
              whileInView="show"
              viewport={{ once: true, amount: 0.35 }}
            >
              <div>
                <p className="eyebrow">Contact</p>
                <h2>Let&apos;s build digital products that feel sharp, useful and memorable.</h2>
              </div>

              <div className="contact-details">
                <a href="mailto:delacruzc410@gmail.com">delacruzc410@gmail.com</a>
                <a href="tel:+529993965989">9993-96-5989</a>
                <a
                  href="https://delacruz188.github.io/carlosdelacruzportfolio.github.io/"
                  target="_blank"
                  rel="noreferrer"
                >
                  Portfolio archive
                </a>
              </div>
            </motion.div>
          </section>
        </main>
      </BrowserFrame>
    </div>
  );
}
