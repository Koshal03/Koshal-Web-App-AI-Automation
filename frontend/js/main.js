// theme toggle
const root = document.documentElement, tbtn = document.getElementById("theme");
function setIcon() { tbtn.innerHTML = `<i class="ti ti-${root.dataset.theme === "dark" ? "sun" : "moon"}"></i>`; }
setIcon();
tbtn.onclick = () => { root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark"; try { localStorage.setItem("theme", root.dataset.theme); } catch (e) {} setIcon(); };
document.querySelectorAll("#menu a").forEach(a => a.addEventListener("click", () => document.body.classList.remove("open")));

// animated network background
const cv = document.getElementById("bg"), ctx = cv.getContext("2d");
let W, H, pts = [], mouse = {x: -999, y: -999};
function size() {
  W = cv.width = innerWidth; H = cv.height = innerHeight;
  pts = Array.from({length: Math.min(80, Math.floor(W / 18))}, () => ({x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - .5) * .4, vy: (Math.random() - .5) * .4}));
}
addEventListener("resize", size); size();
addEventListener("mousemove", e => { mouse.x = e.clientX; mouse.y = e.clientY; });
function frame() {
  ctx.clearRect(0, 0, W, H);
  const light = root.dataset.theme === "light", rgb = light ? "70,90,200" : "120,150,255";
  for (const p of pts) {
    p.x += p.vx; p.y += p.vy;
    if (p.x < 0 || p.x > W) p.vx *= -1;
    if (p.y < 0 || p.y > H) p.vy *= -1;
    ctx.fillStyle = `rgba(${rgb},.7)`; ctx.fillRect(p.x, p.y, 2, 2);
  }
  for (let i = 0; i < pts.length; i++) {
    for (let j = i + 1; j < pts.length; j++) {
      const d = Math.hypot(pts[i].x - pts[j].x, pts[i].y - pts[j].y);
      if (d < 130) { ctx.strokeStyle = `rgba(${rgb},${.2 * (1 - d / 130)})`; ctx.beginPath(); ctx.moveTo(pts[i].x, pts[i].y); ctx.lineTo(pts[j].x, pts[j].y); ctx.stroke(); }
    }
    const m = Math.hypot(pts[i].x - mouse.x, pts[i].y - mouse.y);
    if (m < 160) { ctx.strokeStyle = `rgba(155,107,255,${.5 * (1 - m / 160)})`; ctx.beginPath(); ctx.moveTo(pts[i].x, pts[i].y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke(); }
  }
  requestAnimationFrame(frame);
}
if (!matchMedia("(prefers-reduced-motion: reduce)").matches) frame();

// scroll reveal + counters
function count(el) {
  const end = +el.dataset.count, t0 = performance.now();
  (function step(n) { const p = Math.min((n - t0) / 1500, 1); el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(step); })(t0);
}
const io = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) { e.target.classList.add("in"); e.target.querySelectorAll("[data-count]").forEach(count); io.unobserve(e.target); }
}), {threshold: .1});
document.querySelectorAll(".reveal").forEach(el => io.observe(el));

// 3D tilt + cursor glow
document.querySelectorAll(".tilt").forEach(c => {
  c.addEventListener("mousemove", e => {
    const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    c.style.transform = `perspective(800px) rotateX(${(y - .5) * -8}deg) rotateY(${(x - .5) * 8}deg) translateY(-4px)`;
    c.style.setProperty("--mx", x * r.width + "px"); c.style.setProperty("--my", y * r.height + "px");
  });
  c.addEventListener("mouseleave", () => c.style.transform = "");
});

// PWA: service worker (offline support)
if ("serviceWorker" in navigator) addEventListener("load", () => navigator.serviceWorker.register("/sw.js").catch(() => {}));