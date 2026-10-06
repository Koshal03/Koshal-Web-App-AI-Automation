const $ = id => document.getElementById(id);
const cssv = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
const COLORS = ["#4f8cff", "#22d3ee", "#9b6bff", "#2dd4bf", "#ff6bd6"];

// canvas helper: size comes from CSS, so it never grows on hi-dpi screens
function setup(c) {
  const d = window.devicePixelRatio || 1, w = c.clientWidth, h = c.clientHeight;
  if (c._w !== w || c._h !== h || c._d !== d) { c.width = w * d; c.height = h * d; c._w = w; c._h = h; c._d = d; }
  const x = c.getContext("2d"); x.setTransform(d, 0, 0, d, 0, 0); x.clearRect(0, 0, w, h);
  return [x, w, h];
}

let series = Array(24).fill(50), sTgt = series.slice();
let bars = Array(10).fill(30), bTgt = bars.slice();
let split = {Web: 30, Mobile: 20, "AI/ML": 25, Analytics: 15, Bots: 10}, sp = {...split};
let hover = -1, born = performance.now();

const lineC = $("big-line");
lineC.addEventListener("mousemove", e => { const r = lineC.getBoundingClientRect(); hover = Math.round((e.clientX - r.left) / r.width * 23); });
lineC.addEventListener("touchmove", e => { const r = lineC.getBoundingClientRect(); hover = Math.round((e.touches[0].clientX - r.left) / r.width * 23); }, {passive: true});
["mouseleave", "touchend"].forEach(ev => lineC.addEventListener(ev, () => hover = -1));

function drawLine() {
  const [x, w, h] = setup(lineC), L = 34, B = 18, T = 8, pw = w - L - 6, ph = h - B - T;
  x.font = "11px Inter"; x.fillStyle = cssv("--mut"); x.textAlign = "right"; x.lineWidth = 1;
  for (let i = 0; i <= 4; i++) {
    const y = T + ph * i / 4; x.strokeStyle = "rgba(120,140,255,.15)"; x.beginPath(); x.moveTo(L, y); x.lineTo(w - 6, y); x.stroke();
    x.fillText(100 - i * 25, L - 6, y + 4);
  }
  const P = series.map((v, i) => [L + i / 23 * pw, T + ph - v / 100 * ph]);
  const g = x.createLinearGradient(0, T, 0, T + ph); g.addColorStop(0, "rgba(155,107,255,.5)"); g.addColorStop(1, "rgba(155,107,255,0)");
  x.beginPath(); P.forEach((p, i) => i ? x.lineTo(...p) : x.moveTo(...p)); x.lineTo(L + pw, T + ph); x.lineTo(L, T + ph); x.fillStyle = g; x.fill();
  x.beginPath(); P.forEach((p, i) => i ? x.lineTo(...p) : x.moveTo(...p)); x.strokeStyle = "#9b6bff"; x.lineWidth = 2.5; x.lineJoin = "round"; x.stroke();
  const [lx, ly] = P[23], pu = 4 + 2 * Math.sin(Date.now() / 250);
  x.beginPath(); x.arc(lx, ly, pu, 0, 7); x.fillStyle = "#22d3ee"; x.fill();
  if (hover >= 0 && hover <= 23) {
    const [hx, hy] = P[hover];
    x.strokeStyle = "rgba(255,255,255,.3)"; x.beginPath(); x.moveTo(hx, T); x.lineTo(hx, T + ph); x.stroke();
    x.beginPath(); x.arc(hx, hy, 5, 0, 7); x.fillStyle = "#fff"; x.fill();
    const t = Math.round(series[hover]) + "k visits", tw = x.measureText(t).width + 16, bx = Math.min(Math.max(hx - tw / 2, L), w - tw - 6);
    x.fillStyle = "#1a2048"; x.fillRect(bx, Math.max(hy - 34, 2), tw, 22); x.fillStyle = "#fff"; x.textAlign = "center"; x.fillText(t, bx + tw / 2, Math.max(hy - 34, 2) + 15);
  }
}

function drawDonut() {
  const [x, w, h] = setup($("big-donut")), keys = Object.keys(sp), tot = keys.reduce((a, k) => a + sp[k], 0) || 1;
  const R = Math.min(w, h) / 2 - 12, cx = w / 2, cy = h / 2, grow = Math.min((performance.now() - born) / 900, 1);
  let a = -Math.PI / 2; x.lineWidth = Math.max(16, R * .32); x.lineCap = "butt";
  keys.forEach((k, i) => { const s = sp[k] / tot * Math.PI * 2 * grow; x.beginPath(); x.arc(cx, cy, R - x.lineWidth / 2, a, a + Math.max(s - .03, 0)); x.strokeStyle = COLORS[i % 5]; x.stroke(); a += s; });
  x.fillStyle = cssv("--txt"); x.textAlign = "center"; x.font = "700 20px Sora"; x.fillText(keys.length, cx, cy + 4);
  x.fillStyle = cssv("--mut"); x.font = "12px Inter"; x.fillText("services", cx, cy + 22);
}

function drawBars() {
  const [x, w, h] = setup($("big-bars")), B = 18, bw = w / bars.length;
  x.font = "11px Inter"; x.textAlign = "center";
  bars.forEach((v, i) => {
    const bh = v / 100 * (h - B - 6), bx = i * bw + bw * .18, y = h - B - bh;
    const g = x.createLinearGradient(0, y, 0, h - B); g.addColorStop(0, i % 2 ? "#9b6bff" : "#ff6bd6"); g.addColorStop(1, "rgba(79,140,255,.5)");
    x.fillStyle = g; x.fillRect(bx, y, bw * .64, bh);
    x.fillStyle = cssv("--mut"); x.fillText(`-${bars.length - 1 - i}h`, bx + bw * .32, h - 4);
  });
}

(function loop() {
  series = series.map((v, i) => v + (sTgt[i] - v) * .1); bars = bars.map((v, i) => v + (bTgt[i] - v) * .1);
  for (const k in split) sp[k] = (sp[k] ?? 0) + (split[k] - (sp[k] ?? 0)) * .1;
  drawLine(); drawDonut(); drawBars(); requestAnimationFrame(loop);
})();

// KPI tween + delta
const prev = {};
function kpi(id, to, fmt) {
  const el = $(id), from = prev[id] ?? 0, t0 = performance.now();
  (function s(n) { const p = Math.min((n - t0) / 800, 1); el.textContent = fmt(from + (to - from) * p); if (p < 1) requestAnimationFrame(s); })(t0);
  if (prev[id] != null) { const d = to - prev[id], e = $(id + "-d"); e.textContent = (d >= 0 ? "▲ " : "▼ ") + fmt(Math.abs(d)); e.className = d >= 0 ? "up" : "down"; }
  prev[id] = to;
}
const EVENTS = ["New lead from website form", "Chatbot resolved a support ticket", "Dashboard report exported", "New order received", "API call spike handled", "Mobile app update installed"];
function feed() {
  const ul = $("feed"), li = document.createElement("li");
  li.innerHTML = `<i></i><span>${EVENTS[Math.floor(Math.random() * EVENTS.length)]}</span><small>${new Date().toLocaleTimeString()}</small>`;
  ul.prepend(li); while (ul.children.length > 6) ul.lastChild.remove();
}
function legend() {
  const tot = Object.values(split).reduce((a, b) => a + b, 0) || 1;
  $("legend").innerHTML = Object.keys(split).map((k, i) => `<li><i style="background:${COLORS[i % 5]}"></i>${k}<b>${Math.round(split[k] / tot * 100)}%</b></li>`).join("");
}
function simulate() {
  return {series: sTgt.slice(1).concat(Math.max(15, Math.min(95, sTgt[23] + Math.random() * 18 - 9))), revenue: 48250 + Math.random() * 1200, visitors: 12400 + Math.random() * 240, leads: 342 + Math.random() * 12, conversion: 3.1 + Math.random() * 1.5, split, bars: bTgt.map(() => 25 + Math.random() * 75)};
}
async function poll() {
  let d, live = true;
  try { const r = await fetch(API + "/api/stats", {cache: "no-store"}); if (!r.ok) throw 0; d = await r.json(); }
  catch (e) { d = simulate(); live = false; }
  sTgt = d.series; bTgt = d.bars; split = d.split; legend();
  kpi("d-rev", d.revenue, v => "$" + Math.round(v).toLocaleString());
  kpi("d-vis", d.visitors, v => Math.round(v).toLocaleString());
  kpi("d-lead", d.leads, v => Math.round(v).toLocaleString());
  kpi("d-conv", d.conversion, v => v.toFixed(1) + "%");
  $("d-time").textContent = new Date().toLocaleTimeString();
  $("d-status").textContent = live ? "● Connected" : "● Demo data (offline)"; $("d-status").className = "status " + (live ? "ok" : "off");
  if (Math.random() < .7) feed();
}
poll(); setInterval(poll, 2500);
