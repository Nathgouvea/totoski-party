/* ==========================================================
   TOTOSKI PARTY ✦ the chaos engine (now Safari-friendly)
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
  const text = word.textContent.trim();
  word.textContent = "";
  for (const ch of text) {
    const s = document.createElement("span");
    s.className = "ch";
    s.textContent = ch;
    s.style.setProperty("--i", charIndex++);
    s.setAttribute("aria-hidden", "true");
    word.appendChild(s);
  }
});

/* ---------- 2. countdown ---------- */
const cd = $("#countdown");
const cdEls = Object.fromEntries($$("[data-unit]", cd).map((el) => [el.dataset.unit, el]));
const units = { d: 86400, h: 3600, m: 60, s: 1 };
let cdTimer;
function tickCountdown() {
  let diff = Math.max(0, Math.floor((PARTY.midnight - Date.now()) / 1000));
  if (diff === 0) {
    clearInterval(cdTimer);
    cd.innerHTML = '<div style="padding:1rem 2rem"><b>HAPPY 2027!!!</b></div>';
    $(".countdown-label").textContent = "see you at Aliados";
    setInterval(() => burst(innerWidth * Math.random(), innerHeight * 0.3, 50), 1200);
    return;
  }
  for (const [u, secs] of Object.entries(units)) {
    const val = String(Math.floor(diff / secs)).padStart(2, "0");
    diff %= secs;
    const el = cdEls[u];
    if (el.textContent !== val) {
      el.textContent = val;
      el.classList.remove("tick");
      void el.offsetWidth; // restart animation
      el.classList.add("tick");
    }
  }
}
tickCountdown();
cdTimer = setInterval(tickCountdown, 1000);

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
  { threshold: 0.15 }
);
$$(".reveal").forEach((el) => io.observe(el));

/* ---------- 4. confetti canvas ----------
   - DPR capped at 1.5 (big win on Retina Macs / iPhones)
   - no shadowBlur (very slow in Safari's canvas)
   - the loop sleeps when there's nothing to draw            */
const canvas = $("#fx");
const ctx = canvas.getContext("2d");
let W, H, DPR;
function resize() {
  DPR = Math.min(window.devicePixelRatio || 1, 1.5);
  W = canvas.width = Math.round(innerWidth * DPR);
  H = canvas.height = Math.round(innerHeight * DPR);
  canvas.style.width = innerWidth + "px";
  canvas.style.height = innerHeight + "px";
}
resize();
addEventListener("resize", resize, { passive: true });

const COLORS = ["#ff3ec9", "#c6ff00", "#ff8a00", "#00e5ff", "#8a2cff", "#fff4e0"];
const particles = [];
let running = false;

function addParticle(x, y, o = {}) {
  particles.push({
    x: x * DPR,
    y: y * DPR,
    vx: (o.vx ?? rand(-9, 9)) * DPR,
    vy: (o.vy ?? rand(-16, -4)) * DPR,
    g: (o.g ?? 0.35) * DPR,
    rot: rand(0, Math.PI * 2),
    vr: rand(-0.3, 0.3),
    w: rand(6, 12) * DPR,
    h: rand(10, 18) * DPR,
    color: pick(COLORS),
    paw: o.paw ?? Math.random() < 0.04, // the occasional paw, not an emoji storm
    life: 0,
    max: o.max ?? rand(100, 160),
    spark: o.spark || 0,
  });
  if (!running) {
    running = true;
    requestAnimationFrame(frame);
  }
}

function burst(x, y, n = 100) {
  if (reduceMotion) return;
  for (let i = 0; i < n; i++) addParticle(x, y);
}

function rain(n = 60) {
  if (reduceMotion) return;
  for (let i = 0; i < n; i++) {
    setTimeout(() => addParticle(rand(0, innerWidth), -20, { vx: rand(-1, 1), vy: rand(2, 5), g: 0.06, max: 360 }), i * 40);
  }
}

// a few slow sparkles drifting up
setInterval(() => {
  if (reduceMotion || document.hidden || particles.length > 25) return;
  addParticle(rand(0, innerWidth), innerHeight + 10, { vx: rand(-0.3, 0.3), vy: rand(-1.3, -0.5), g: 0, max: 700, spark: rand(1.5, 3), paw: false });
}, 450);

function frame() {
  ctx.clearRect(0, 0, W, H);
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.life++;
    p.vy += p.g;
    p.vx *= 0.985;
    p.x += p.vx;
    p.y += p.vy;
    p.rot += p.vr;
    const fade = 1 - p.life / p.max;
    if (fade <= 0 || p.y > H + 40 || p.y < -100) {
      particles.splice(i, 1);
      continue;
    }
    ctx.globalAlpha = fade;
    ctx.fillStyle = p.color;
    if (p.spark) {
      const r = p.spark * DPR;
      ctx.fillRect(p.x - r, p.y - r, r * 2, r * 2);
    } else if (p.paw) {
      ctx.font = `${22 * DPR}px serif`;
      ctx.fillText("🐾", p.x, p.y);
    } else {
      ctx.setTransform(Math.cos(p.rot), Math.sin(p.rot), -Math.sin(p.rot) * Math.cos(p.life / 5), Math.cos(p.rot) * Math.cos(p.life / 5), p.x, p.y);
      ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      ctx.setTransform(1, 0, 0, 1, 0, 0);
    }
  }
  ctx.globalAlpha = 1;
  if (particles.length) requestAnimationFrame(frame);
  else {
    running = false;
    ctx.clearRect(0, 0, W, H);
  }
}

// welcome burst
setTimeout(() => {
  burst(innerWidth * 0.2, innerHeight * 0.6, 60);
  burst(innerWidth * 0.8, innerHeight * 0.6, 60);
}, 700);

/* ---------- 5. paw-print cursor trail (sparse) ---------- */
let lastPaw = 0;
let pawSide = 1;
addEventListener("pointermove", (e) => {
  if (reduceMotion || e.pointerType !== "mouse") return;
  const now = performance.now();
  if (now - lastPaw < 160) return;
  lastPaw = now;
  const paw = document.createElement("span");
  paw.className = "paw";
  paw.textContent = "🐾";
  pawSide *= -1;
  paw.style.transform = `translate(${e.clientX + pawSide * 8 - 8}px, ${e.clientY + 12}px)`;
  document.body.appendChild(paw);
  setTimeout(() => paw.remove(), 1000);
}, { passive: true });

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

function hearts(x, y, n = 7) {
  for (let i = 0; i < n; i++) {
    const h = document.createElement("span");
    h.className = "float-heart";
    h.textContent = pick(["♥", "✦"]);
    h.style.color = pick(COLORS);
    h.style.transform = `translate(${x - 12 + rand(-20, 20)}px, ${y - 14 + rand(-10, 10)}px)`;
    h.style.setProperty("--dx", rand(-90, 90) + "px");
    h.style.animationDelay = i * 40 + "ms";
    document.body.appendChild(h);
    setTimeout(() => h.remove(), 1800);
  }
}

$$("[data-meow]").forEach((el) =>
  el.addEventListener("click", (e) => {
    meow();
    hearts(e.clientX, e.clientY);
  })
);

/* ---------- 7. 3D tilt on cards & polaroids (rAF-throttled) ---------- */
if (!reduceMotion && matchMedia("(hover: hover)").matches) {
  $$("[data-tilt]").forEach((el) => {
    let raf = 0;
    el.addEventListener("pointermove", (e) => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        const r = el.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - 0.5;
        const py = (e.clientY - r.top) / r.height - 0.5;
        const base = el.style.getPropertyValue("--r") || "0deg";
        el.style.transition = "transform .08s";
        el.style.transform = `perspective(800px) rotate(${base}) rotateY(${px * 16}deg) rotateX(${-py * 16}deg) scale(1.03)`;
      });
    }, { passive: true });
    el.addEventListener("pointerleave", () => {
      cancelAnimationFrame(raf);
      raf = 0;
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
  "are you sure?",
  "the cats are crying rn",
  "wrong button bestie",
  "we made extra tea for you…",
  "the Siamese is judging you",
  "the tabby went upside down in sadness",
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
    no.textContent = "yes";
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
  burst(r.left + r.width / 2, r.top + r.height / 2, 180);
  burst(innerWidth * 0.1, innerHeight, 60);
  burst(innerWidth * 0.9, innerHeight, 60);
  rain(50);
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

/* ---------- 9. trippy mode (opt-in, heavier) ---------- */
const trip = $("#trip");
trip.addEventListener("click", () => {
  const on = document.body.classList.toggle("trippy");
  trip.setAttribute("aria-pressed", on);
  trip.querySelector("span").textContent = on ? "too trippy" : "more trippy";
  if (on) rain(30);
});

/* ---------- 10. easter egg: type "meow" anywhere ---------- */
let typed = "";
addEventListener("keydown", (e) => {
  typed = (typed + e.key.toLowerCase()).slice(-4);
  if (typed === "meow") {
    meow();
    rain(70);
  }
});
