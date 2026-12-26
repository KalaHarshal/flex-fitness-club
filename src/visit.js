const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const sessions = [
  "Barbell foundations",
  "Cardio intervals",
  "Group conditioning",
  "Hypertrophy basics",
];
const monthly = 1499,
  annual = 14990;
const money = (value) => "₹" + value.toLocaleString("en-IN");
const plans = [
  ["Free trial", "₹0", "Meet a coach and try a session.", "Plan a trial"],
  [
    "Monthly",
    money(monthly),
    "One month of access at a time.",
    "Ask about monthly",
  ],
  [
    "Annual",
    money(annual),
    "Save " + money(monthly * 12 - annual) + " over twelve monthly payments.",
    "Ask about annual",
  ],
];
const indiaTime = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Kolkata",
  hour: "2-digit",
  minute: "2-digit",
});
const today = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Kolkata",
  weekday: "short",
}).format();
export function initVisit() {
  const el = (s) => document.querySelector(s);
  const clock = () => (el("time").textContent = indiaTime.format() + " IST");
  clock();
  setInterval(clock, 30000);
  const form = el("form"),
    { plan, session, firstName } = form.elements;
  const reset = () => {
    el("output").textContent = "";
    el("#actions").hidden = true;
    el("#wa").removeAttribute("href");
  };
  const request = (index, slot = 0) => {
    reset();
    plan.selectedIndex = index;
    session.selectedIndex = slot;
  };
  el(".offers").innerHTML = plans
    .map(
      ([name, price, note, action]) =>
        "<article><h3>" +
        name +
        "</h3><b>" +
        price +
        "</b><span>" +
        note +
        '</span><a href="#trial" class="cta">' +
        action +
        "</a></article>",
    )
    .join("");
  document
    .querySelectorAll(".offers a")
    .forEach((a, i) => (a.onclick = () => request(i)));
  document
    .querySelectorAll("header .cta,.invite a,#final a")
    .forEach((a) => (a.onclick = () => request(0)));
  // Build all the options once so changing days never clears an enquiry.
  const week = days.map((day, d) =>
    (d === 6 ? ["08:00", "10:00"] : ["07:00", "12:00", "18:30"]).map(
      (time, i) => {
        const title = sessions[(d + i) % sessions.length];
        session.add(new Option(day + " · " + time + " · " + title));
        return { time, title, index: session.length - 1 };
      },
    ),
  );
  const dayButtons = days.map((day, d) => {
    const button = document.createElement("button");
    button.textContent = day;
    button.onclick = () => selectDay(d);
    el(".days").append(button);
    return button;
  });
  function selectDay(d) {
    dayButtons.forEach((b, i) => b.setAttribute("aria-pressed", d === i));
    el("#sessions").replaceChildren(
      ...week[d].map(({ time, title, index }) => {
        const a = document.createElement("a");
        a.href = "#trial";
        a.innerHTML =
          "<time>" +
          time +
          "</time><strong>" +
          title +
          "</strong><span>Try class</span>";
        a.onclick = () => request(0, index);
        return a;
      }),
    );
  }
  selectDay(Math.max(0, days.indexOf(today)));
  const phone = import.meta.env.VITE_CLUB_WHATSAPP?.trim() || "";
  const recipient = /^[1-9]\d{7,14}$/.test(phone) ? phone : "";
  el("#actions small").textContent = recipient
    ? "Check the message before sending."
    : "Choose a recipient in WhatsApp. No club number is configured.";
  form.oninput = reset;
  form.onsubmit = (e) => {
    e.preventDefault();
    const message =
      "Hi Flex, I’m " +
      firstName.value.trim() +
      ". Could you confirm availability for " +
      session.value +
      "? I’m interested in the " +
      plan.value.toLowerCase() +
      " option.";
    el("output").textContent = message;
    el("#wa").href =
      "https://wa.me/" + recipient + "?text=" + encodeURIComponent(message);
    el("#actions").hidden = false;
    el("#copy").textContent = "Copy message";
  };
  el("#copy").onclick = async (e) => {
    const button = e.currentTarget;
    try {
      await navigator.clipboard.writeText(el("output").textContent);
      button.textContent = "Copied";
    } catch {
      button.textContent = "Select and copy the text above";
    }
  };
}
