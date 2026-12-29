import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";

gsap.registerPlugin(ScrollTrigger, SplitText);
gsap.defaults({ ease: "power3.out", duration: 0.9 });

export const calm = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Everything that moves on load, on scroll and on hover. Returns a cleanup. */
export function setupMotion(root) {
  const mm = gsap.matchMedia(root);
  const $ = gsap.utils.selector(root);

  mm.add(
    { ok: "(prefers-reduced-motion: no-preference)", wide: "(min-width: 801px)", pin: "(min-width: 1081px) and (min-height: 640px)", mouse: "(hover: hover) and (pointer: fine)" },
    (ctx) => {
      const { ok, wide, mouse } = ctx.conditions;
      if (!ok) return undefined;
      const undo = [];

      const reveal = (targets, trigger, vars = {}) =>
        gsap.from(targets, {
          y: 44, autoAlpha: 0, stagger: 0.09,
          scrollTrigger: { trigger, start: "top 84%", once: true },
          ...vars,
        });
      const each = (selector, fn) => $(selector).forEach(fn);

      hero($, wide, mouse, undo);

      // Headlines rise line by line out of a mask.
      each("main h2, .contact h2", (h) => {
        SplitText.create(h, {
          type: "lines", mask: "lines", linesClass: "line", autoSplit: true,
          onSplit: (s) => gsap.from(s.lines, {
            yPercent: 115, duration: 1.1, stagger: 0.1, ease: "power4.out", onComplete: () => s.revert(),
            scrollTrigger: { trigger: h, start: "top 88%", once: true },
          }),
        });
      });
      each(".intro > p, .verity .pitch", (p) => reveal(p, p));
      each(".notes, .background", (dl) => reveal(dl.children, dl, { y: 24 }));

      // Roles: the cast walks up, then the control bar.
      reveal($(".actor img"), $(".cast")[0], { y: 220, duration: 1.3, stagger: 0.12, ease: "back.out(1.2)" });
      reveal($(".tag"), $(".cast")[0], { y: 12, delay: 0.7 });
      reveal($(".panel"), $(".panel")[0], { y: 80 });

      // Verity: the scene opens up to full width as it scrolls in.
      each(".verity .stage", (s) => {
        gsap.from(s, {
          scale: wide ? 0.8 : 0.92, ease: "none",
          scrollTrigger: { trigger: s, start: "top bottom", end: "top 15%", scrub: 0.6 },
        });
        gsap.fromTo(s.querySelector("img"), { scale: 1.18, yPercent: -3 }, {
          scale: 1, yPercent: 0, ease: "none",
          scrollTrigger: { trigger: s, start: "top bottom", end: "bottom bottom", scrub: 0.6 },
        });
        reveal(s.querySelectorAll(".chip"), s, { y: 26, scale: 0.9, stagger: 0.22, ease: "back.out(1.6)", scrollTrigger: { trigger: s, start: "top 35%", once: true } });
      });
      each(".count", (n) => {
        gsap.from(n, {
          textContent: 0, duration: 1.6, ease: "power2.out", snap: { textContent: 1 },
          scrollTrigger: { trigger: n, start: "top 88%", once: true },
        });
      });
      each(".verity .figures", (g) => reveal(g.children, g));
      each(".verity .flow", (g) => reveal(g.querySelectorAll("article"), g, { stagger: 0.16 }));
      each(".hood > li", (li) => reveal(li.children, li));
      gsap.from($(".flow .bar-line"), { scaleX: 0, transformOrigin: "0 50%", ease: "none", scrollTrigger: { trigger: $(".flow")[0], start: "top 80%", end: "top 35%", scrub: 0.5 } });

      // Career: the ruler draws itself and each photo opens like a shutter.
      gsap.fromTo($(".ruler"), { clipPath: "inset(-20px -80px 100% -80px)" }, { clipPath: "inset(-20px -80px -20px -80px)", ease: "none", scrollTrigger: { trigger: $(".timeline")[0], start: "top 75%", end: "bottom 70%", scrub: 0.3 } });
      each(".job", (j) => {
        reveal(j.querySelectorAll(".when, h3, .text > p:not(.when), dl > div"), j.querySelector(".text"));
        gsap.from(j.querySelector("figure"), { clipPath: "inset(100% 0 0 0 round 32px)", duration: 1.3, ease: "power4.inOut", scrollTrigger: { trigger: j.querySelector("figure"), start: "top 80%", once: true } });
        gsap.fromTo(j.querySelector("img"), { yPercent: -7, scale: 1.16 }, { yPercent: 7, scale: 1.16, ease: "none", scrollTrigger: { trigger: j, start: "top bottom", end: "bottom top", scrub: true } });
      });

      each(".work > ul > li", (li) => reveal(li.children, li, { y: 34 }));

      // Avenor: the robot starts assembled and comes apart as you scroll.
      const pinned = ctx.conditions.pin;
      const apart = gsap.timeline({
        scrollTrigger: pinned
          ? { trigger: $(".diagram")[0], start: "center 53%", end: "+=1100", pin: true, anticipatePin: 1, scrub: 0.6 }
          : { trigger: $(".robot")[0], start: "top 45%", end: "top 5%", scrub: 0.6 },
      });
      if (pinned) apart.to({}, { duration: 0.15 });
      each(".robot img", (img) => apart.from(img, { xPercent: Number(img.dataset.x), yPercent: Number(img.dataset.y), ease: "power1.inOut", duration: 1 }, pinned ? 0.15 : 0));
      if (window.matchMedia("(min-width: 1081px)").matches) {
        apart.from($(".diagram polyline"), { strokeDashoffset: 1, duration: 0.5, stagger: 0.04, ease: "none" }, 0.8);
        apart.from($(".diagram circle"), { scale: 0, transformOrigin: "50% 50%", duration: 0.2, stagger: 0.04 }, 0.8);
        apart.from($(".diagram li"), { autoAlpha: 0, y: 14, duration: 0.3, stagger: 0.04 }, 0.9);
      } else each(".diagram li", (li) => reveal(li, li, { y: 24 }));

      // Context Hub: one change drops in, four briefings fan out from it.
      reveal($(".change"), $(".change")[0], { y: -40, scale: 0.85, ease: "back.out(1.8)" });
      gsap.from($(".briefings > li"), {
        y: 130, rotation: (i) => (i - 1.5) * 5, autoAlpha: 0, stagger: 0.1, duration: 1.1,
        scrollTrigger: { trigger: $(".briefings")[0], start: "top 80%", once: true },
      });
      each(".pipeline ol", (ol) => reveal(ol.children, ol, { y: 0, x: -50, stagger: 0.2 }));
      each(".dayjob article", (a) => reveal(a, a));

      gsap.fromTo($(".contact img"), { yPercent: -6, scale: 1.14 }, { yPercent: 0, scale: 1.02, ease: "none", scrollTrigger: { trigger: $(".contact")[0], start: "top bottom", end: "bottom bottom", scrub: 0.5 } });
      reveal($(".contact .frame > div > :not(h2)"), $(".contact .frame > div")[0], { y: 26 });

      if (mouse) hovers($, undo);

      // Fonts and lazy images change heights.
      const settle = () => { ScrollTrigger.sort(); ScrollTrigger.refresh(); };
      settle();
      document.fonts?.ready.then(settle);
      return () => undo.forEach((f) => f());
    },
  );
  return () => mm.revert();
}

function hero($, wide, mouse, undo) {
  const [soft, eng] = $(".hero h1 > span:not(.sr)");
  const robot = $(".stand .scene");
  gsap.timeline()
    .from($(".hero .clip"), { clipPath: "inset(18% 12% 0% 12% round 60px)", duration: 1.3, ease: "power4.inOut" })
    .from(robot, { yPercent: 70, duration: 1.3, ease: "power4.out" }, 0.45)
    .from(soft, { x: wide ? 260 : -60, autoAlpha: 0, duration: 1.1 }, 0.85)
    .from(eng, { x: wide ? -260 : 60, autoAlpha: 0, duration: 1.1 }, 0.85)
    .from($(".bar"), { y: -24, autoAlpha: 0 }, 1.1)
    .from($(".lead > *"), { y: 26, autoAlpha: 0, stagger: 0.1 }, 1.2)
    .from($(".ask"), { y: 40, autoAlpha: 0, ease: "back.out(1.6)" }, 1.35);

  const scroll = { trigger: $(".hero")[0], start: "top top", end: "bottom top", scrub: true };
  gsap.fromTo($(".clip .scene"), { scale: 1 }, { scale: 1.12, transformOrigin: "50% 100%", ease: "none", scrollTrigger: scroll });
  if (wide) gsap.to($(".hero h1"), { letterSpacing: "-.02em", y: -40, ease: "none", scrollTrigger: { ...scroll } });

  if (!mouse) return;
  const rx = gsap.quickTo($(".stand"), "x", { duration: 0.8 });
  const bx = gsap.quickTo($(".clip .room"), "x", { duration: 1.1 });
  const move = (e) => {
    const k = e.clientX / window.innerWidth - 0.5;
    rx(k * 22);
    bx(k * -14);
  };
  const el = $(".hero")[0];
  el.addEventListener("pointermove", move);
  undo.push(() => el.removeEventListener("pointermove", move));
}

function hovers($, undo) {
  const hover = (selector, over, out) => $(selector).forEach((el) => {
    const enter = () => over(el);
    const leave = () => out(el);
    el.addEventListener("pointerenter", enter);
    el.addEventListener("pointerleave", leave);
    undo.push(() => {
      el.removeEventListener("pointerenter", enter);
      el.removeEventListener("pointerleave", leave);
    });
  });
  const to = (t, v) => gsap.to(t, { duration: 0.45, overwrite: "auto", ...v });
  const spring = { ease: "elastic.out(1, .5)", duration: 0.9 };

  // Buttons lean toward the pointer.
  $(".pill, .cta").forEach((el) => {
    const move = (e) => {
      const r = el.getBoundingClientRect();
      to(el, { x: (e.clientX - r.left - r.width / 2) * 0.18, y: (e.clientY - r.top - r.height / 2) * 0.28 });
    };
    const leave = () => to(el, { x: 0, y: 0, ...spring });
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    undo.push(() => { el.removeEventListener("pointermove", move); el.removeEventListener("pointerleave", leave); });
  });
  hover(".ask button", (el) => to(el.querySelector("i"), { rotation: 90, scale: 1.08 }), (el) => to(el.querySelector("i"), { rotation: 0, scale: 1, ...spring }));
  hover(".actor", (el) => to(el.querySelector("img"), { y: -16, rotation: 1.2 }), (el) => to(el.querySelector("img"), { y: 0, rotation: 0, ...spring }));
  hover(".swatches button", (el) => to(el, { scale: 1.16 }), (el) => to(el, { scale: 1, ...spring }));

  const rows = $(".work > ul > li");
  hover(".work > ul > li",
    (el) => {
      to(el.querySelector("h3"), { x: 22 });
      to(rows.filter((r) => r !== el), { opacity: 0.38 });
      to(el, { opacity: 1 });
    },
    (el) => { to(el.querySelector("h3"), { x: 0 }); to(rows, { opacity: 1 }); });

  hover(".briefings > li",
    (el) => { to(el, { y: -14 }); to(el.querySelector("img"), { scale: 1.07, transformOrigin: "50% 100%" }); },
    (el) => { to(el, { y: 0, ...spring }); to(el.querySelector("img"), { scale: 1 }); });
  hover(".hood > li", (el) => to(el.querySelector("h3"), { x: 18 }), (el) => to(el.querySelector("h3"), { x: 0 }));
  hover(".job figure", (el) => to(el, { scale: 1.02 }), (el) => to(el, { scale: 1 }));
  hover(".verity .figures > div", (el) => to(el.querySelector("dd"), { y: -8 }), (el) => to(el.querySelector("dd"), { y: 0, ...spring }));

  // Avenor: pointing at a label lights up its line.
  const lines = $(".diagram g");
  $(".diagram li").forEach((li, i) => {
    const on = () => { to(lines.filter((_, k) => k !== i), { opacity: 0.2 }); to(lines[i].querySelector("circle"), { scale: 2, transformOrigin: "50% 50%" }); to(li, { x: li.classList.contains("left") ? 8 : -8 }); };
    const off = () => { to(lines, { opacity: 1 }); to(lines[i].querySelector("circle"), { scale: 1, ...spring }); to(li, { x: 0 }); };
    li.addEventListener("pointerenter", on);
    li.addEventListener("pointerleave", off);
    undo.push(() => { li.removeEventListener("pointerenter", on); li.removeEventListener("pointerleave", off); });
  });
}
