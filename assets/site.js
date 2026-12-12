const menu = document.querySelector(".menu");
const nav = document.querySelector("nav");
const links = [...nav.querySelectorAll("a")];
const sections = links.map(link => document.querySelector(link.hash));

function setMenu(open) {
  menu.setAttribute("aria-expanded", String(open));
}
menu.addEventListener("click", () => setMenu(menu.getAttribute("aria-expanded") !== "true"));
document.addEventListener("click", event => {
  if (!menu.contains(event.target)) setMenu(false);
});
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && menu.getAttribute("aria-expanded") === "true") {
    setMenu(false);
    menu.focus();
  }
});

function trackSection() {
  const atBottom = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
  const index = atBottom ? sections.length - 1 :
    sections.filter(section => section.getBoundingClientRect().top <= window.innerHeight * .35).length - 1;
  links.forEach((link, position) => {
    if (index === position) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  });
}
window.addEventListener("scroll", trackSection, {passive: true});
window.addEventListener("resize", trackSection);
trackSection();

const motion = document.querySelector(".motion");
const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
function setMotion(playing) {
  document.body.classList.toggle("paused", !playing);
  document.body.classList.toggle("playing", playing);
  motion.title = playing ? "Pause animation" : "Play animation";
  motion.setAttribute("aria-label", motion.title);
}
setMotion(!reduced.matches);
motion.hidden = false;
motion.addEventListener("click", () => setMotion(document.body.classList.contains("paused")));
reduced.addEventListener("change", () => setMotion(!reduced.matches));

// Draw each field once. CSS moves the two portrait layers independently.
const tau = 2 * Math.PI;
let seed = 49;
function random() {
  seed = seed * 16807 % 2147483647;
  return seed / 2147483647;
}
function normal() {
  return Math.sqrt(-2 * Math.log(random())) * Math.cos(tau * random());
}
function dot(ctx, x, y, radius, color, alpha = 1) {
  ctx.fillStyle = color;
  ctx.globalAlpha = alpha;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, tau);
  ctx.fill();
}
function oval(ctx, x, y, a, b, angle, color, alpha) {
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = color;
  ctx.lineWidth = .85;
  ctx.beginPath();
  ctx.ellipse(x, y, a, b, angle, 0, tau);
  ctx.stroke();
}

// Vary the width of the point cloud along a curved path.
function field(ctx, count, palette, path) {
  for (let i = 0; i < count; i++) {
    const t = random();
    const [x, y, spread] = path(t);
    const scatter = random() < .13 ? 2 : 1;
    const shade = Math.min(palette.length - 1, Math.max(0,
      Math.floor((t + .08 * normal()) * palette.length)));
    const size = .5 + 2.25 * random() ** 3;
    const opacity = (.3 + .65 * random()) * Math.sin(Math.PI * t) ** .45;
    dot(ctx, x + spread * normal() * scatter, y + spread * normal() * scatter,
      size, palette[shade], opacity);
  }
}

function portraitArt() {
  const back = document.querySelector(".cloud").getContext("2d");
  const front = document.querySelector(".stream").getContext("2d");
  back.scale(2, 2);
  front.scale(2, 2);
  const purple = ["#ba9df9", "#9562ec", "#6234cc", "#9273f9", "#aaa2ff"];
  const warm = ["#ec93d5", "#f06bac", "#ff8e69", "#ffad65"];
  const cool = ["#81d6eb", "#489edb", "#5864e8", "#6133cd", "#a487f9"];
  oval(back, 374, 373, 313, 245, -.66, "#7957cc", .39);
  oval(back, 374, 375, 289, 259, .85, "#835acc", .27);
  field(back, 6900, purple, t => {
    const angle = 2.73 + 2.22 * t;
    const radius = 244 + 37 * Math.sin(t * 11);
    return [375 + radius * Math.cos(angle), 375 + radius * Math.sin(angle), 20 + 17 * Math.cos(t * 16)];
  });
  field(back, 4200, warm, t => [
    412 + 206 * t + 23 * Math.sin(7 * t),
    170 + 240 * t - 65 * Math.sin(4.4 * t),
    23 + 15 * Math.sin(t * 13)
  ]);
  field(back, 7000, cool, t => {
    const angle = -.35 + t * 2.37;
    const radius = 248 - 29 * Math.sin(t * 10);
    return [375 + radius * Math.cos(angle), 375 + radius * Math.sin(angle), 21 + 12 * Math.sin(t * 19)];
  });
  field(front, 4200, ["#dfa2fb","#a670ed","#6731c6","#6041dc","#625fee"], t => [
    59 + 355 * t, 465 + 151 * t + 41 * Math.sin(t * 5.9),
    4 + 20 * Math.sin(Math.PI * t) ** 2
  ]);
  for (const [x,y,size,color] of [
    [149,183,7,"#7540da"], [453,107,5,"#e482d4"], [648,274,8,"#ff9569"],
    [585,555,6,"#477ad9"], [341,646,5,"#6b4af1"], [83,400,4,"#9f73e3"]
  ]) dot(back, x, y, size, color);
}
portraitArt();

// These are illustrations of the research themes, not measurements.
const topics = [...document.querySelectorAll(".topics canvas")];
function drawTopic(canvas, index) {
  const ctx = canvas.getContext("2d");
  ctx.scale(2, 2);
  ctx.fillStyle = ["#eae3fb", "#fce5e2", "#e0e9fb"][index];
  ctx.fillRect(0, 0, 410, 175);
  if (index === 0) {
    for (const [x, y, radius] of [[35, 29, 60], [110, 150, 59], [206, 75, 67], [316, 13, 44], [355, 137, 71]]) {
      for (let i = 0; i < 1450; i++) {
        const angle = random() * tau;
        const edge = radius * (1 + .07 * Math.cos(angle * 4 + x));
        const r = random() < .3 ? edge + 2 * normal() : Math.sqrt(random()) * edge;
        dot(ctx, x + r * Math.cos(angle), y + r * Math.sin(angle), random() * 1.65,
          r < radius * .46 ? "#4c1ea7" : "#8855dc", random());
      }
    }
  } else if (index === 1) {
    for (let line = 0; line < 6; line++) {
      field(ctx, 1100, ["#f69276", "#ee6377", "#ad4776"], t =>
        [490 * t - 40, 85 + (line - 2.5) * (16 + 13 * Math.cos(t * tau)) + 36 * Math.sin(t * 6.5), 3]);
    }
    for (let i = 0; i < 9; i++) {
      const x = 25 + i * 45;
      const y = 85 + 36 * Math.sin((x + 40) / 490 * 6.5);
      dot(ctx, x, y, 13, "#fff5ef", .93);
      dot(ctx, x, y, 8, "#df4f70", .85);
      oval(ctx, x, y, 13, 13, 0, "#cc3b74", 1);
    }
  } else {
    for (let i = 0; i < 9; i++) {
      const x = 20 + 47 * i;
      const y = 88 + 48 * Math.sin(i * 2);
      field(ctx, 900, [["#255db7"], ["#7277ea"], ["#449ec8"]][i % 3],
        t => [x + 70 * (t - .5), y + 32 * Math.cos(5 * t + i), 12]);
    }
  }
}
topics.forEach(drawTopic);
