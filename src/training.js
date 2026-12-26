export const goalData = [
  [
    "Build muscle",
    15,
    "Start with controlled reps and keep a simple training log.",
    "Hypertrophy basics",
  ],
  [
    "Lose fat",
    11,
    "Choose a pace you can repeat each week.",
    "Cardio intervals",
  ],
  [
    "Get stronger",
    19,
    "Build clean technique before adding weight.",
    "Barbell foundations",
  ],
  [
    "Stay consistent",
    13,
    "Pick a regular time and train with a partner.",
    "Group conditioning",
  ],
];
export const zoneData = [
  [
    "Strength",
    "Free weights, racks and room to lift.",
    "M2 9v6m3-10v14M5 12h14m0-7v14m3-10v6",
  ],
  [
    "Cardio",
    "Find your rhythm with intervals and endurance work.",
    "M1 12h6l3-8 4 16 3-8h6",
  ],
  [
    "Functional",
    "Carry, push and pull through full-body circuits.",
    "M6 9a6 6 0 1 0 12 0 6 6 0 0 0-12 0M3 22v-3a9 9 0 0 1 18 0v3Z",
  ],
  [
    "Classes",
    "Move together in a coach-led studio session.",
    "M8 8a4 4 0 1 0 8 0 4 4 0 1 0-8 0M5 22a7 7 0 0 1 14 0M1 17q0-5 5-5m17 5q0-5-5-5",
  ],
];
import gsap from "gsap";
export function initTraining(isCalm) {
  const $ = (s) => document.querySelector(s),
    all = (s) => Array.from(document.querySelectorAll(s));
  let paused = isCalm(),
    near = false,
    zone = -1,
    goal = -1;
  const buttons = (data, icons) =>
    data
      .map(
        ([name, , path]) =>
          "<button>" +
          (icons
            ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' +
              path +
              '"/></svg>'
            : "") +
          name +
          "</button>",
      )
      .join("");
  $("#list").innerHTML = buttons(goalData, false);
  $(".zonebar").innerHTML = buttons(zoneData, true);
  $(".goalpic").innerHTML = goalData
    .map(
      ([name, n]) =>
        '<img loading="lazy" alt="' + name + '" src="media/' + n + '.webp">',
    )
    .join("");
  $("#films").innerHTML = zoneData
    .map(
      ([name], i) =>
        '<video muted loop playsinline preload="none" aria-label="' +
        name +
        ' stock video" data-src="media/' +
        i +
        '.mp4" data-poster="media/' +
        i +
        '.jpg"></video>',
    )
    .join("");
  all(".row").forEach(
    (row, i) =>
      (row.innerHTML = (i ? [10, 11, 8, 9, 16, 3] : [5, 6, 7, 12, 17, 14])
        .map((n) => '<img loading="lazy" alt="" src="media/' + n + '.webp">')
        .join("")),
  );
  const activate = (s, i) =>
    all(s).forEach((b, j) => {
      b.classList.toggle("on", i === j);
      b.setAttribute("aria-pressed", i === j);
    });
  function choose(i) {
    if (i === goal) return;
    goal = i;
    activate("#list button", i);
    $("#tip").textContent = "Coach tip · " + goalData[i][2];
    $("#match").textContent = "Suggested class — " + goalData[i][3];
    all(".goalpic img").forEach((n, j) => {
      gsap.to(n, {
        opacity: i === j ? 1 : 0,
        scale: i === j ? 1 : 1.12,
        duration: isCalm() ? 0 : 0.48,
        overwrite: true,
      });
    });
  }
  const videos = all("video");
  function play() {
    videos.forEach((v, j) => {
      if (near && !v.poster) v.poster = v.dataset.poster;
      if (near && zone === j && !paused && !document.hidden) {
        if (!v.src) v.src = v.dataset.src;
        v.muted = true;
        v.play().catch(() => {
          if (!document.hidden && j === zone && near && v.paused) {
            paused = true;
            play();
          }
        });
      } else v.pause();
    });
    $("#play").textContent = paused ? "Play" : "Pause";
    $("#play").setAttribute(
      "aria-label",
      paused ? "Play video" : "Pause video",
    );
  }
  function show(i) {
    if (i === zone) return;
    zone = i;
    activate(".zonebar button", i);
    videos.forEach((v, j) => v.classList.toggle("on", i === j));
    $("#zone").textContent = zoneData[i][0].toUpperCase();
    $("#desc").textContent = zoneData[i][1];
    if (!isCalm())
      gsap.fromTo(
        ".zonecopy",
        { y: 20, opacity: 0.35 },
        { y: 0, opacity: 1, duration: 0.4, overwrite: true },
      );
    play();
  }
  new IntersectionObserver(
    ([e]) => {
      near = e.isIntersecting;
      play();
    },
    { rootMargin: "250px" },
  ).observe($("#zones"));
  $("#play").onclick = () => {
    paused = !paused;
    play();
  };
  choose(0);
  show(0);
  for (let [id, sel, change] of [
    ["goals", "#list button", choose],
    ["zones", ".zonebar button", show],
  ])
    all(sel).forEach(
      (b, i) =>
        (b.onclick = () => {
          const s = $("#" + id);
          if (!isCalm())
            scrollTo({
              top:
                s.offsetTop +
                ((s.offsetHeight - s.firstElementChild.offsetHeight) *
                  (i + 0.48)) /
                  4,
              behavior: "instant",
            });
          change(i);
        }),
    );
  $(".compare input").oninput = (e) =>
    $(".compare").style.setProperty("--split", e.target.value + "%");
  return {
    play,
    show,
    choose,
    setPaused(value) {
      paused = value;
      play();
    },
  };
}
