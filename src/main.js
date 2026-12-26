import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { projected } from "./fallback.js";
import { initVisit } from "./visit.js";
import { initTraining } from "./training.js";
import { initReviews } from "./reviews.js";
import reviews from "./reviews.json";
initReviews(reviews);
initVisit();
gsap.registerPlugin(ScrollTrigger);
const $ = (s) => document.querySelector(s),
  all = (s) => Array.from(document.querySelectorAll(s));
const reduced = matchMedia("(prefers-reduced-motion: reduce)"),
  small = matchMedia("(max-width:740px),(max-aspect-ratio:4/5)");
let calm = reduced.matches,
  draw,
  manual = false;
const weight = $("#weight"),
  clamp = (v) => Math.max(0, Math.min(1, v)),
  mix = (a, b, t) => a + (b - a) * t,
  smooth = (t) => t * t * (3 - 2 * t);
const counter = { kg: 0 };
let target = 0;
function tick(kg) {
  target = Math.max(target, kg);
  gsap.to(counter, {
    kg: target,
    duration: 0.18,
    overwrite: true,
    onUpdate: () =>
      ($("#load span").textContent = Math.round(counter.kg) + " KG"),
  });
}
tick(10);
const ready = Promise.allSettled([
  document.fonts.ready.then(() => tick(55)),
  $("#athlete")
    .decode()
    .then(() => tick(75)),
]);
Promise.race([ready, new Promise((r) => setTimeout(r, 2400))]).then(() => {
  tick(100);
  setTimeout(() => $("#load").classList.add("done"), 180);
  if (!calm)
    gsap.from(".hero h1 span", {
      y: 70,
      opacity: 0,
      duration: 0.85,
      delay: 0.18,
      stagger: 0.12,
      ease: "power3.out",
    });
  ScrollTrigger.refresh();
});
let initialized = false;
function model() {
  if (initialized || calm) return;
  initialized = true;
  draw = projected(weight, small.matches);
  if (
    small.matches ||
    innerHeight <= 600 ||
    navigator.connection?.saveData ||
    !window.WebGL2RenderingContext
  )
    return;
  // Render a lightweight first frame while the optional WebGL chunk loads.
  new Promise((resolve) => setTimeout(resolve, 1500))
    .then(() => import("./model.js"))
    .then(({ dumbbell }) => {
      if (calm) {
        initialized = false;
        return;
      }
      draw = dumbbell(weight, false);
      lastDraw = "";
      update();
      weight
        .querySelector("canvas")
        .addEventListener("webglcontextlost", () => {
          draw = projected(weight, small.matches);
          lastDraw = "";
          update();
        });
    })
    .catch(() => {
      draw = projected(weight, small.matches);
      lastDraw = "";
      update();
    });
}
const { play, choose, show, setPaused } = initTraining(() => calm);
const menu = $("#menu");
function navigation(open) {
  $("nav").classList.toggle("open", open);
  menu.setAttribute("aria-expanded", open);
}
menu.onclick = () => navigation(menu.getAttribute("aria-expanded") !== "true");
document.addEventListener("click", (e) => {
  if (!menu.contains(e.target)) navigation(false);
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && menu.getAttribute("aria-expanded") === "true") {
    navigation(false);
    menu.focus();
  }
});
document.addEventListener("visibilitychange", play);
// Chapters in animation order. Each keyframe stores scroll Y, viewport x/y, scale, roll and yaw.
const stages = [
  "home",
  "plans",
  "gear",
  "goals",
  "zones",
  "progress",
  "schedule",
  "rates",
  "final",
  "visit",
].map((id) => document.getElementById(id));
let states = [],
  lastDraw = "",
  hs,
  screenWidth,
  screenHeight,
  orbitRadius,
  documentRange,
  rowWidths;
function measure() {
  const m = small.matches,
    vh = $(".hero").offsetHeight;
  screenWidth = document.documentElement.clientWidth;
  screenHeight = vh;
  orbitRadius = $(".orbit").offsetWidth / 2;
  documentRange = Math.max(
    1,
    document.documentElement.scrollHeight - innerHeight,
  );
  rowWidths = rows.map((row) => row.offsetWidth);
  hs = stages.map((s) => [s.offsetTop, s.offsetHeight - vh]);
  const pos = (i, r = 0) => hs[i][0] + hs[i][1] * r;
  states = [
    [0, m ? 0.815 : 0.845, m ? 0.775 : 0.81, m ? 0.65 : 0.55, -0.43, -0.57],
    [pos(0, 1), m ? 0.52 : 0.51, 0.5, m ? 1.06 : 1.13, 0.25, 1.08],
    [pos(1), 0.84, 0.2, 0.48, 0.54, 2.65],
    [pos(1, 1), m ? 0.18 : 0.51, 0.81, 0.56, -0.45, 3.9],
    [pos(2), 0.85, 0.18, 0.52, 0.38, 5.63],
    [pos(3), m ? 0.86 : 0.545, m ? 0.18 : 0.77, 0.43, -0.5, 6.95],
    [pos(3, 1), m ? 0.862 : 0.54, m ? 0.18 : 0.26, 0.48, 0.6, 9.9],
    [pos(4), 0.8, 0.36, 0.56, -0.52, 11.75],
    [pos(4, 1), 0.78, 0.26, 0.61, 0.39, 15.1],
    [pos(5), m ? 0.85 : 0.47, m ? 0.15 : 0.83, 0.39, -0.52, 16.45],
    [pos(6), 0.84, 0.18, 0.42, 0.24, 18.4],
    [pos(7), 0.88, 0.16, 0.39, -0.45, 19.55],
    [pos(7) + Math.max(50, hs[7][1]), 0.94, 0.15, 0.27, -0.56, 20.65],
    [pos(8), m ? 0.5 : 0.76, m ? 0.62 : 0.43, m ? 1.18 : 1.38, 0.04, 21.48],
    [pos(9), m ? 0.5 : 0.76, -0.34, 1.15, 0.04, 21.48],
  ];
  states.sort((a, b) => a[0] - b[0]);
  lastDraw = "";
  update();
}
const halo = $(".halo"),
  athlete = $("#athlete"),
  invite = $(".invite"),
  headline = $("h1"),
  meter = $("#meter");
const rows = all(".row"),
  photos = all(".stack img"),
  lines = all("#plans h2 span"),
  stats = all(".stats div"),
  badges = all(".orbit span");
function update() {
  if (!hs) return;
  const y = scrollY,
    w = screenWidth,
    vh = screenHeight;
  meter.style.transform = "scaleX(" + clamp(y / documentRange) + ")";
  const orbit = calm ? 0 : (y - hs[5][0]) * 0.002;
  if (calm || Math.abs(y - hs[5][0]) < vh * 2)
    badges.forEach((n, i) => {
      const angle = orbit + (i * 2 * Math.PI) / 3;
      n.style.transform =
        "rotate(" +
        angle +
        "rad) translateX(" +
        orbitRadius +
        "px) rotate(" +
        -angle +
        "rad)";
    });
  if (calm) return;
  // Keep utility controls and the membership comparison clear of the model.
  const fade = (at) => clamp((y - at) / (0.35 * vh));
  weight.style.opacity =
    1 -
    fade(hs[5][0] - 0.35 * vh) +
    fade(hs[8][0] - 0.46 * vh) -
    fade(hs[9][0] - 0.65 * vh);
  let z = states.findIndex((a) => a[0] > y);
  if (z < 0) z = states.length - 1;
  let A = states[Math.max(0, z - 1)],
    B = states[z],
    f = smooth(clamp((y - A[0]) / Math.max(1, B[0] - A[0]))),
    [, x, q, k, angle, spin] = A.map((a, j) => mix(a, B[j], f));
  weight.style.transform =
    "translate3d(" +
    x * w +
    "px," +
    q * vh +
    "px,0) translate(-50%,-50%) scale(" +
    k +
    ")";
  let key = angle.toFixed(3) + spin.toFixed(3);
  if (draw && weight.style.opacity !== "0" && key !== lastDraw) {
    draw(angle, spin);
    lastDraw = key;
  }
  const ratio = (i) => clamp((y - hs[i][0]) / Math.max(hs[i][1], 1));
  updateHero(ratio(0));
  updateCoaching(ratio(1));
  updateGallery(clamp((y - hs[2][0] + vh) / (hs[2][1] + 2 * vh)), w);
  choose(Math.min(3, Math.floor(ratio(3) * 4)));
  show(Math.min(3, Math.floor(ratio(4) * 4)));
}
let previousHero, previousCoaching;
function updateHero(h) {
  if (h === previousHero) return;
  previousHero = h;
  halo.style.transform = "scale(" + (1 - h * 0.65) + ")";
  athlete.style.transform =
    "translateY(" + h * 64 + "%) scale(" + (1 - 0.36 * h) + ")";
  invite.style.opacity = 1 - clamp(h * 2);
  invite.inert = h > 0.5;
  headline.style.transform = "translateY(" + -h * 115 + "%)";
  headline.style.opacity = 1 - h;
  stats.forEach((n, i) => {
    n.style.transform = "translateY(" + -h * (30 + i * 13) + "vh)";
    n.inert = h > 0.5;
    n.style.opacity = 1 - clamp(h * 2);
  });
}
function updateCoaching(p) {
  if (p === previousCoaching) return;
  previousCoaching = p;
  photos.forEach((n, i) => {
    let v = smooth(clamp((p - i * 0.32 + 0.07) * 2.6));
    n.style.transform =
      "translateY(" +
      (1 - v) * 125 +
      "%) rotate(" +
      ((1 - v) * 18 + [-7, 5, -2][i]) +
      "deg)";
    n.style.opacity = clamp(v * 3);
  });
  lines.forEach((n, i) => {
    let u = clamp(p * 3.2 - i * 0.75 + 0.48);
    n.style.opacity = 0.18 + 0.82 * u;
    n.style.transform = "translateY(" + (1 - u) * 32 + "px)";
  });
}
function updateGallery(travel, w) {
  rows.forEach(
    (n, i) =>
      (n.style.transform =
        "translateX(" +
        -(rowWidths[i] - w * 0.86) * (i ? 1 - travel : travel) +
        "px)"),
  );
}
function mode() {
  previousHero = previousCoaching = undefined;
  document.documentElement.classList.toggle("reduce", calm);
  $("#motion").textContent = calm ? "Enable motion" : "Reduce motion";
  setPaused(calm);
  model();
  if (calm) {
    stats.forEach((n) => (n.inert = false));
    invite.style.opacity = 1;
    invite.inert = false;
  }
  if (calm)
    for (const n of [
      halo,
      athlete,
      headline,
      ...stats,
      ...photos,
      ...rows,
      ...lines,
    ])
      n.removeAttribute("style");
  measure();
  ScrollTrigger.refresh();
}
$("#motion").onclick = () => {
  manual = true;
  calm = !calm;
  mode();
  $("#motion").scrollIntoView({ block: "end" });
};
reduced.onchange = () => {
  if (!manual) {
    calm = reduced.matches;
    mode();
  }
};
mode();
ScrollTrigger.create({
  start: 0,
  end: "max",
  onUpdate: update,
  onRefresh: measure,
});
window.addEventListener("resize", measure);
window.addEventListener("load", measure);
// Opening the hours or directions changes the total page length.
new ResizeObserver(measure).observe(document.querySelector("main"));
