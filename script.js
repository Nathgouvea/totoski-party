/* ==========================================================
   TOTOSKI PARTY ✦ the chaos engine
   ========================================================== */

const PARTY = {
  midnight: new Date("2027-01-01T00:00:00"), // local time of whoever opens it
};

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const rand = (a, b) => a + Math.random() * (b - a);
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

/* ---------- 1. wavy title letters ---------- */
let charIndex = 0;
$$(".wave").forEach((word) => {
  const text = word.textContent;
  word.textContent = "";
  [...text].forEach((ch) => {
    const s = document.createElement("span");
    s.className = "ch";
    s.textContent = ch;
    s.style.setProperty("--i", charIndex++);
    s.setAttribute("aria-hidden", "true");
    word.appendChild(s);
  });
});

/* ---------- 2. countdown ---------- */
const cd = $("#countdown");
const units = { d: 86400, h: 3600, m: 60, s: 1 };
let celebrated = false;
function tickCountdown() {
  let diff = Math.max(0, Math.floor((PARTY.midnight - Date.now()) / 1000));
  if (diff === 0) {
    if (!celebrated) {
      celebrated = true;
      cd.innerHTML = '<div style="padding:1rem 2rem"><b>HAPPY 2027!!! 🎆</b></div>';
      $(".countdown-label").textContent = "the puddle has transcended";
      setInterval(() => burst(innerWidth * Math.random(), innerHeight * 0.3, 60), 900);
    }
    return;
  }
  for (const [u, secs] of Object.entries(units)) {
    const val = String(Math.floor(diff / secs)).padStart(2, "0");
    diff %= secs;
    const el = cd.querySelector(`[data-unit="${u}"]`);
    if (el.textContent !== val) {
      el.textContent = val;
      el.classList.remove("tick");
      void el.offsetWidth; // restart animation
      el.classList.add("tick");
    }
  }
}
tickCountdown();
setInterval(tickCountdown, 1000);

/* ---------- 3. reveal on scroll ---------- */
const io = new IntersectionObserver(
  (entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) {
        e.target.classList.add("in");
        io.unobserve(e.target);
      }
    });
  },
  { threshold: 0.18 }
);
$$(".reveal").forEach((el) => io.observe(el));

/* ---------- 4. confetti / emoji particle canvas ---------- */
const canvas = $("#fx");
const ctx = canvas.getContext("2d");
let W, H, DPR;
function resize() {
  DPR = Math.min(window.devicePixelRatio || 1, 2);
  W = canvas.width = innerWidth * DPR;
  H = canvas.height = innerHeight * DPR;
  canvas.style.width = innerWidth + "px";
  canvas.style.height = innerHeight + "px";
}
resize();
addEventListener("resize", resize);

const COLORS = ["#ff3ec9", "#c6ff00", "#ff8a00", "#00e5ff", "#8a2cff", "#fff4e0", "#b3242c"];
const EMOJI = ["🐾", "🐱", "😻", "🥂", "✨", "💖", "🎉", "🫠", "🧶", "🍾"];
const particles = [];

function addParticle(x, y, opts = {}) {
  const emoji = opts.emoji ?? Math.random() < 0.18;
  particles.push({
    x: x * DPR,
    y: y * DPR,
    vx: (opts.vx ?? rand(-9, 9)) * DPR,
    vy: (opts.vy ?? rand(-16, -4)) * DPR,
    g: (opts.g ?? 0.35) * DPR,
    rot: rand(0, Math.PI * 2),
    vr: rand(-0.3, 0.3),
    w: rand(6, 13) * DPR,
    h: rand(10, 20) * DPR,
    color: pick(COLORS),
    char: emoji ? pick(EMOJI) : null,
    size: rand(18, 34) * DPR,
    life: 0,
    max: opts.max ?? rand(110, 180),
    wobble: rand(0, 10),
  });
}

function burst(x, y, n = 120) {
  if (reduceMotion) return;
  for (let i = 0; i < n; i++) addParticle(x, y);
}

function rain(n = 60) {
  if (reduceMotion) return;
  for (let i = 0; i < n; i++) {
    setTimeout(() => {
      addParticle(rand(0, innerWidth), -40, { vx: rand(-1, 1), vy: rand(2, 6), g: 0.08, emoji: true, max: 400 });
    }, i * 45);
  }
}

// ambient sparkles drifting up, very chill
function ambient() {
  if (reduceMotion || document.hidden) return;
  if (particles.length < 40) {
    particles.push({
      x: rand(0, W), y: H + 10, vx: rand(-0.3, 0.3) * DPR, vy: rand(-1.4, -0.5) * DPR, g: 0,
      rot: 0, vr: 0, w: 0, h: 0, color: pick(COLORS), char: null, size: 0,
      life: 0, max: 900, wobble: rand(0, 10), spark: rand(1.5, 3.5) * DPR,
    });
  }
}
setInterval(ambient, 260);

function frame() {
  ctx.clearRect(0, 0, W, H);
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.life++;
    p.vy += p.g;
    p.vx *= 0.985;
    p.x += p.vx + Math.sin((p.life + p.wobble * 10) / 12) * 0.6 * DPR;
    p.y += p.vy;
    p.rot += p.vr;
    const fade = Math.max(0, 1 - p.life / p.max);
    if (fade <= 0 || p.y > H + 60 || p.y < -200) {
      particles.splice(i, 1);
      continue;
    }
    ctx.save();
    ctx.globalAlpha = fade;
    ctx.translate(p.x, p.y);
    if (p.spark) {
      ctx.fillStyle = p.color;
      ctx.shadowColor = p.color;
      ctx.shadowBlur = 12 * DPR;
      ctx.beginPath();
      ctx.arc(0, 0, p.spark * (0.7 + 0.3 * Math.sin(p.life / 8)), 0, Math.PI * 2);
      ctx.fill();
    } else if (p.char) {
      ctx.rotate(p.rot * 0.3);
      ctx.font = `${p.size}px serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(p.char, 0, 0);
    } else {
      ctx.rotate(p.rot);
      ctx.scale(1, Math.cos(p.life / 5)); // 3D-ish flip
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
    }
    ctx.restore();
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// welcome burst
setTimeout(() => {
  burst(innerWidth * 0.2, innerHeight * 0.6, 70);
  burst(innerWidth * 0.8, innerHeight * 0.6, 70);
}, 600);

/* ---------- 5. paw-print cursor trail ---------- */
let lastPaw = 0;
let pawSide = 1;
addEventListener("pointermove", (e) => {
  if (reduceMotion || e.pointerType !== "mouse") return;
  const now = performance.now();
  if (now - lastPaw < 90) return;
  lastPaw = now;
  const paw = document.createElement("span");
  paw.className = "paw";
  paw.textContent = "🐾";
  pawSide *= -1;
  paw.style.left = e.clientX + pawSide * 8 - 9 + "px";
  paw.style.top = e.clientY + 12 + "px";
  paw.style.filter = `hue-rotate(${(now / 8) % 360}deg)`;
  document.body.appendChild(paw);
  setTimeout(() => paw.remove(), 1100);
});

/* ---------- 6. tap a cat → synthesized meow + hearts ---------- */
let audioCtx;
function meow() {
  try {
    audioCtx ??= new (window.AudioContext || window.webkitAudioContext)();
    const t = audioCtx.currentTime;
    const base = rand(480, 720);
    const osc = audioCtx.createOscillator();
    const filter = audioCtx.createBiquadFilter();
    const gain = audioCtx.createGain();
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(base, t);
    osc.frequency.exponentialRampToValueAtTime(base * 1.6, t + 0.18);
    osc.frequency.exponentialRampToValueAtTime(base * 0.75, t + 0.6);
    filter.type = "bandpass";
    filter.Q.value = 3;
    filter.frequency.setValueAtTime(900, t);
    filter.frequency.linearRampToValueAtTime(2200, t + 0.2);
    filter.frequency.linearRampToValueAtTime(700, t + 0.6);
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(0.35, t + 0.06);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.65);
    osc.connect(filter).connect(gain).connect(audioCtx.destination);
    osc.start(t);
    osc.stop(t + 0.7);
  } catch (_) { /* no audio, no problem */ }
}

function hearts(x, y, n = 8) {
  for (let i = 0; i < n; i++) {
    const h = document.createElement("span");
    h.className = "float-heart";
    h.textContent = pick(["💖", "💗", "😻", "💕", "🐾", "✨"]);
    h.style.left = x - 14 + rand(-20, 20) + "px";
    h.style.top = y - 14 + rand(-10, 10) + "px";
    h.style.setProperty("--dx", rand(-90, 90) + "px");
    h.style.setProperty("--rot", rand(-60, 60) + "deg");
    h.style.animationDelay = i * 40 + "ms";
    document.body.appendChild(h);
    setTimeout(() => h.remove(), 2000);
  }
}

$$("[data-meow]").forEach((el) =>
  el.addEventListener("click", (e) => {
    meow();
    hearts(e.clientX, e.clientY);
  })
);

/* ---------- 7. 3D tilt on cards & polaroids ---------- */
if (!reduceMotion) {
  $$("[data-tilt]").forEach((el) => {
    el.addEventListener("pointermove", (e) => {
      if (e.pointerType !== "mouse") return;
      const r = el.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5;
      const py = (e.clientY - r.top) / r.height - 0.5;
      const base = getComputedStyle(el).getPropertyValue("--r") || "0deg";
      el.style.transition = "transform .08s";
      el.style.transform = `perspective(800px) rotate(${base.trim() || "0deg"}) rotateY(${px * 18}deg) rotateX(${-py * 18}deg) scale(1.04)`;
    });
    el.addEventListener("pointerleave", () => {
      el.style.transition = "";
      el.style.transform = "";
    });
  });
}

/* ---------- 8. RSVP: the yes is huge, the no is a coward ---------- */
const yes = $("#yes");
const no = $("#no");
const arena = $("#arena");
const noMsg = $("#noMsg");
const yay = $("#yay");
const pleas = [
  "are you sure? 🥺",
  "the cats are crying rn",
  "wrong button bestie",
  "we bought extra blankets for you…",
  "the Siamese is judging you",
  "the tabby went upside down in sadness 🙃",
  "ok now you're just being silly",
  "the button literally doesn't want you to click it",
  "fine. FINE. it's a yes now.",
];
let dodges = 0;

function dodge(e) {
  if (dodges >= pleas.length - 1) return;
  e?.preventDefault?.();
  const a = arena.getBoundingClientRect();
  const b = no.getBoundingClientRect();
  const padX = (b.width / a.width) * 50 + 2;
  const padY = (b.height / a.height) * 50 + 4;
  let x, y;
  do {
    x = rand(padX, 100 - padX);
    y = rand(padY, 100 - padY);
  } while (Math.abs(x - 50) < 26 && Math.abs(y - 50) < 24); // don't hide behind YES
  no.style.left = x + "%";
  no.style.top = y + "%";
  no.style.scale = Math.max(0.55, 1 - dodges * 0.06);
  noMsg.textContent = pleas[dodges];
  dodges++;
  if (dodges === pleas.length - 1) {
    noMsg.textContent = pleas[pleas.length - 1];
    no.textContent = "yes 🥹";
    no.style.scale = 1.2;
    no.style.opacity = 1;
    no.style.borderColor = "var(--lime)";
  }
}
no.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") dodge(e); });
no.addEventListener("click", (e) => {
  if (dodges >= pleas.length - 1) return celebrate(e);
  dodge(e);
});

function celebrate(e) {
  const r = (e?.currentTarget || yes).getBoundingClientRect();
  const cx = r.left + r.width / 2;
  const cy = r.top + r.height / 2;
  burst(cx, cy, 220);
  burst(innerWidth * 0.1, innerHeight, 80);
  burst(innerWidth * 0.9, innerHeight, 80);
  rain(70);
  meow();
  setTimeout(meow, 350);
  setTimeout(() => {
    yay.hidden = false;
    $("#yayClose").focus();
  }, 700);
}
yes.addEventListener("click", celebrate);
$("#yayClose").addEventListener("click", () => {
  yay.hidden = true;
  yes.focus();
});
yay.addEventListener("click", (e) => { if (e.target === yay) yay.hidden = true; });
addEventListener("keydown", (e) => { if (e.key === "Escape") yay.hidden = true; });

/* ---------- 9. trippy mode ---------- */
const trip = $("#trip");
trip.addEventListener("click", () => {
  const on = document.body.classList.toggle("trippy");
  trip.setAttribute("aria-pressed", on);
  trip.querySelector("span").textContent = on ? "too trippy" : "more trippy";
  if (on) rain(30);
});

/* ---------- 10. konami-ish: type "meow" anywhere ---------- */
let typed = "";
addEventListener("keydown", (e) => {
  typed = (typed + e.key.toLowerCase()).slice(-4);
  if (typed === "meow") {
    meow();
    rain(80);
  }
});

console.log("%c🐾 TOTOSKI PARTY 🐾 type 'meow' on the page. trust us.", "font-size:20px;background:#ff3ec9;color:#12001f;padding:6px 12px;border-radius:8px");
