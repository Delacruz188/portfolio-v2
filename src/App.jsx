import { useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  avenorParts, background, briefings, dayJob, email, github, jobs, nav, phone, pipeline, projects, questions, roles,
} from "./content";

const Arrow = () => (
  <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M12 19V5M6 11l6-6 6 6" />
  </svg>
);

const Face = () => <img src="/favicon.svg" width="30" height="30" alt="" />;

function FloatingNav() {
  const [current, setCurrent] = useState(null);

  useEffect(() => {
    const ids = ["top", "roles", ...nav.map(([id]) => id)];
    const seen = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setCurrent(e.target.id)),
      { rootMargin: "-45% 0px -54% 0px" },
    );
    ids.forEach((id) => seen.observe(document.getElementById(id)));
    return () => seen.disconnect();
  }, []);

  const shown = current && current !== "top";
  return (
    <nav className="float" data-shown={Boolean(shown)} inert={!shown} aria-label="Sections">
      <a href="#top" aria-label="Back to top"><Face /></a>
      {nav.map(([id, label]) => (
        <a key={id} href={`#${id}`} aria-current={current === id ? "true" : undefined}>{label}</a>
      ))}
    </nav>
  );
}

function Ask() {
  const [i, setI] = useState(0);
  const [q, a] = questions[i];
  return (
    <div className="ask">
      <p className="answer" key={i} aria-live="polite">
        <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true">
          <circle cx="10" cy="10" r="10" fill="#3f9c70" />
          <path d="M6 10.2l2.7 2.7L14 7.6" fill="none" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        {a}
      </p>
      <button type="button" onClick={() => setI((i + 1) % questions.length)}>
        <span>{q}</span>
        <i><Arrow /></i>
        <span className="sr">Next question</span>
      </button>
    </div>
  );
}

function Hero() {
  return (
    <header className="hero" id="top">
      <div className="frame">
        <div className="clip">
          <img className="scene" src="/img/hero-room.webp" alt="" fetchPriority="high" />
        </div>
        <h1><span className="sr">Carlos De la Cruz, </span><span>Software</span> <span>engineer</span></h1>
        <div className="stand">
          <img className="scene" src="/img/hero-robot.webp" alt="A robot in a knitted sweater, with filing drawers for a body, carrying a stack of documents" fetchPriority="high" />
        </div>
        <div className="bar">
          <a className="logo" href="#top"><Face />Carlos De la Cruz</a>
          <nav aria-label="Main">
            {nav.slice(0, 3).map(([id, label]) => <a key={id} href={`#${id}`}>{label}</a>)}
          </nav>
          <a className="pill" href="#contact">Contact</a>
        </div>
        <Ask />
      </div>
      <div className="lead">
        <p>Front end and AI. I build web products end to end, and I’ve led the teams that ship them.</p>
        <a className="pill" href="#work">See my work</a>
      </div>
    </header>
  );
}

function Roles() {
  const [on, setOn] = useState(1);
  const role = roles[on];
  const slot = (i) => ["center", "right", "left"][(i - on + 3) % 3];
  return (
    <section className="roles" id="roles">
      <h2>Engineer first</h2>
      <div className="cast">
        {roles.map((r, i) => (
          <button key={r.id} type="button" className="actor" data-slot={slot(i)} aria-pressed={i === on} onClick={() => setOn(i)}>
            <img src={`/img/trio-${r.id}.webp`} width="800" height="1360" alt="" />
            <span className="tag"><b>{r.name}</b><small>{r.short}</small></span>
          </button>
        ))}
      </div>
      <div className="panel">
        <div>
          <h3>Role</h3>
          <div className="swatches">
            {roles.map((r, i) => (
              <button key={r.id} type="button" className={r.id} aria-label={r.name} aria-pressed={i === on} onClick={() => setOn(i)} />
            ))}
          </div>
        </div>
        <div className="wide" aria-live="polite">
          <h3>{role.name}</h3>
          <p>{role.copy}</p>
        </div>
        <div>
          <h3>Done on</h3>
          <p>{role.where.join(", ")}</p>
        </div>
        <div>
          <h3>Working with</h3>
          <p>{role.uses}</p>
        </div>
        <a className="cta" href={`mailto:${email}?subject=${encodeURIComponent(role.name)}`}>Email me</a>
      </div>
    </section>
  );
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const monthIndex = ([y, m]) => y * 12 + m - 1;

function Experience() {
  const box = useRef(null);
  const pill = useRef(null);
  const [ticks, setTicks] = useState([]);

  // The ruler is a real month scale: each job sits at the month it started.
  useLayoutEffect(() => {
    const el = box.current;
    let stops = [];
    const today = new Date();
    const now = today.getFullYear() * 12 + today.getMonth();
    const move = () => {
      if (!stops.length) return;
      const rect = el.getBoundingClientRect();
      const y = Math.min(Math.max(window.innerHeight / 2 - rect.top, stops[0][0]), stops.at(-1)[0]);
      const k = Math.max(1, stops.findIndex(([sy]) => y <= sy));
      const [[y0, m0], [y1, m1]] = [stops[k - 1], stops[k]];
      const m = Math.round(m0 + ((y - y0) / (y1 - y0)) * (m1 - m0));
      pill.current.style.transform = `translate(-50%, -50%) translateY(${y}px)`;
      pill.current.textContent = m >= now ? "Now" : `${MONTHS[m % 12]} ${Math.floor(m / 12)}`;
    };
    const measure = () => {
      const top = el.getBoundingClientRect().top;
      stops = [...el.querySelectorAll(".job")].map((j, i) => {
        const r = j.querySelector(".when").getBoundingClientRect();
        return [r.top + r.height / 2 - top, monthIndex(jobs[i].from)];
      });
      stops.push([el.offsetHeight - 40, now]);
      const next = [];
      for (let k = 1; k < stops.length; k++) {
        const [[y0, m0], [y1, m1]] = [stops[k - 1], stops[k]];
        for (let m = m0; m < m1; m++) next.push([y0 + ((m - m0) / (m1 - m0)) * (y1 - y0), m]);
      }
      setTicks(next);
      move();
    };
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    window.addEventListener("scroll", move, { passive: true });
    return () => {
      ro.disconnect();
      window.removeEventListener("scroll", move);
    };
  }, []);

  return (
    <section className="experience" id="experience">
      <h2>From one screen to the whole project</h2>
      <div className="timeline" ref={box}>
        <div className="ruler" aria-hidden="true">
          {ticks.map(([y, m]) => (
            <i key={m} style={{ top: y }} data-year={m % 12 === 0 ? m / 12 : undefined} />
          ))}
          <b ref={pill}>Now</b>
        </div>
        {jobs.map((j) => (
          <article className="job" key={j.year}>
            <div className="text">
              <p className="when">{j.year}</p>
              <h3>{j.title}</h3>
              <p>{j.copy}</p>
              <dl>
                {j.facts.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
              </dl>
            </div>
            <img src={`/img/${j.img}.webp`} width="1300" height="1500" alt={j.alt} loading="lazy" />
          </article>
        ))}
      </div>
    </section>
  );
}

function Work() {
  return (
    <section className="work" id="work">
      <h2>Six projects at CBQA</h2>
      <ul>
        {projects.map((p) => (
          <li key={p.name}>
            <h3>{p.name}</h3>
            <p>{p.what}</p>
            <div><p>{p.did}</p><small>{p.tech}</small></div>
          </li>
        ))}
      </ul>
      <dl className="background">
        {background.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
      </dl>
    </section>
  );
}

// Diagram units: 1240 x 1000, with the 1500:2300 render centred at full height.
const IMG_W = 1000 * (1500 / 2300);
const IMG_X = (1240 - IMG_W) / 2;

function Avenor() {
  return (
    <div className="avenor">
      <div className="intro">
        <h2>Avenor puts paperwork to work</h2>
        <p>
          My document intelligence platform: contracts, invoices and case files become knowledge you can question.
          Here is the job of each part.
        </p>
      </div>
      <div className="diagram">
        <svg viewBox="0 0 1240 1000" aria-hidden="true">
          {avenorParts.map((p) => {
            const x = IMG_X + p.x * IMG_W;
            const y = p.y * 1000;
            const ly = p.at * 10 + 13;
            const [edge, bend] = p.side === "left" ? [250, 290] : [960, 920];
            return (
              <g key={p.name}>
                <polyline points={`${edge},${ly} ${bend},${ly} ${x},${y}`} />
                <circle cx={x} cy={y} r="5" />
              </g>
            );
          })}
        </svg>
        <img src="/img/exploded.webp" width="1200" height="1840" alt="The robot taken apart: head, collar, sweater, memory core, scanner, drawers and base" loading="lazy" />
        <ul>
          {avenorParts.map((p) => (
            <li key={p.name} className={p.side} style={{ "--at": `${p.at}%` }}>
              <h3>{p.name}</h3>
              <p>{p.copy}</p>
            </li>
          ))}
        </ul>
      </div>
      <dl className="notes">
        <div><dt>My part</dt><dd>Product concept, business analysis, functional requirements and architecture</dd></div>
        <div><dt>Made for</dt><dd>Legal, finance, foreign trade, commerce and healthcare</dd></div>
        <div><dt>Stage</dt><dd>Personal project. The diagram shows its full intended scope</dd></div>
      </dl>
    </div>
  );
}

function ContextHub() {
  return (
    <div className="hub">
      <div className="intro">
        <h2>Context Hub tells each person what changed for them</h2>
        <p>
          Decisions get lost between meetings, documents and tickets. Context Hub is my design for one shared source
          that keeps people and AI agents working from the same facts.
        </p>
      </div>
      <p className="change"><span>Example change</span>The approval flow has a new step</p>
      <ul className="briefings">
        {briefings.map((b) => (
          <li key={b.id} className={b.id}>
            <img src={`/img/role-${b.id}.webp`} width="800" height="800" alt="" loading="lazy" />
            <h3>{b.name}</h3>
            <ul>{b.gets.map((g) => <li key={g}>{g}</li>)}</ul>
          </li>
        ))}
      </ul>
      <div className="pipeline">
        <h3>The workflow I explored</h3>
        <ol>
          {pipeline.map(([k, v]) => <li key={k}><b>{k}</b> {v}</li>)}
        </ol>
      </div>
      <dl className="notes">
        <div><dt>My part</dt><dd>Problem definition, product design, information flows and automation architecture</dd></div>
        <div><dt>For AI agents</dt><dd>Structured context, so generated code respects past decisions and business rules</dd></div>
        <div><dt>Stage</dt><dd>Personal project. The workflow is a technical exploration, the rest is product vision</dd></div>
      </dl>
    </div>
  );
}

function Contact() {
  return (
    <footer className="contact" id="contact">
      <div className="frame">
        <img src="/img/wave.webp" alt="The robot in a green sweater, waving" loading="lazy" />
        <div>
          <h2>Let’s talk</h2>
          <p>Tell me what you’re building, or what’s stuck.</p>
          <a className="pill" href={`mailto:${email}`}>{email}</a>
          <p className="links"><a href={phone.href}>{phone.label}</a><a href={github}>GitHub</a></p>
        </div>
      </div>
    </footer>
  );
}

export default function App() {
  return (
    <>
      <FloatingNav />
      <Hero />
      <main>
        <Roles />
        <Experience />
        <Work />
        <section className="ai" id="ai">
          <Avenor />
          <ContextHub />
          <div className="dayjob">
            <h2>AI in my day job</h2>
            <div>{dayJob.map(([k, v]) => <article key={k}><h3>{k}</h3><p>{v}</p></article>)}</div>
          </div>
        </section>
      </main>
      <Contact />
    </>
  );
}
