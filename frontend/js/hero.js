// Live hero: charts fed by /api/stats + chatbot typing demo + highlight cycle
const line = document.getElementById("live-line"), bars = document.getElementById("live-bars");
const lc = line.getContext("2d"), bc = bars.getContext("2d");
let cur = Array(24).fill(50), tgt = cur.slice(), barV = Array(10).fill(40), barT = barV.slice();

function fit(c) { const r = c.getBoundingClientRect(), d = devicePixelRatio || 1; c.width = r.width * d; c.height = r.height * d; c.getContext("2d").setTransform(d, 0, 0, d, 0, 0); return r; }
function drawLine() {
  const r = fit(line), w = r.width, h = r.height;
  lc.clearRect(0, 0, w, h);
  lc.strokeStyle = "rgba(120,140,255,.12)";
  for (let i = 1; i < 4; i++) { lc.beginPath(); lc.moveTo(0, h * i / 4); lc.lineTo(w, h * i / 4); lc.stroke(); }
  const pts = cur.map((v, i) => [i / (cur.length - 1) * w, h - 6 - v / 100 * (h - 14)]);
  const g = lc.createLinearGradient(0, 0, 0, h); g.addColorStop(0, "rgba(79,140,255,.45)"); g.addColorStop(1, "rgba(79,140,255,0)");
  lc.beginPath(); pts.forEach((p, i) => i ? lc.lineTo(...p) : lc.moveTo(...p)); lc.lineTo(w, h); lc.lineTo(0, h); lc.fillStyle = g; lc.fill();
  lc.beginPath(); pts.forEach((p, i) => i ? lc.lineTo(...p) : lc.moveTo(...p)); lc.strokeStyle = "#7aa7ff"; lc.lineWidth = 2; lc.stroke();
  const [lx, ly] = pts[pts.length - 1], pulse = 3 + 2 * Math.sin(Date.now() / 250);
  lc.beginPath(); lc.arc(lx - 3, ly, pulse, 0, 7); lc.fillStyle = "#22d3ee"; lc.fill();
}
function drawBars() {
  const r = fit(bars), w = r.width, h = r.height, bw = w / barV.length;
  bc.clearRect(0, 0, w, h);
  barV.forEach((v, i) => { const bh = v / 100 * (h - 8); bc.fillStyle = i % 2 ? "#9b6bff" : "#ff6bd6"; bc.fillRect(i * bw + 3, h - bh - 3, bw - 6, bh); });
}
(function loop() {
  cur = cur.map((v, i) => v + (tgt[i] - v) * .08); barV = barV.map((v, i) => v + (barT[i] - v) * .08);
  drawLine(); drawBars(); requestAnimationFrame(loop);
})();

const fmtN = n => Math.round(n).toLocaleString();
function tween(el, to, fmt) { const from = +el.dataset.v || 0, t0 = performance.now(); el.dataset.v = to;
  (function s(n) { const p = Math.min((n - t0) / 800, 1); el.textContent = fmt(from + (to - from) * p); if (p < 1) requestAnimationFrame(s); })(t0); }
async function poll() {
  let d;
  try { d = await (await fetch(API + "/api/stats")).json(); }
  catch (e) { d = {series: tgt.slice(1).concat(Math.max(15, Math.min(95, tgt[23] + Math.random() * 18 - 9))), revenue: 48000 + Math.random() * 900, visitors: 12400 + Math.random() * 150, leads: 340 + Math.random() * 8, bars: barT.map(() => 25 + Math.random() * 75)}; }
  tgt = d.series; barT = d.bars;
  tween(document.getElementById("k-rev"), d.revenue, v => "$" + fmtN(v));
  tween(document.getElementById("k-vis"), d.visitors, fmtN);
  tween(document.getElementById("k-lead"), d.leads, fmtN);
  const p1 = 60 + Math.random() * 35, p2 = 40 + Math.random() * 45;
  [["d1", p1], ["d2", p2]].forEach(([id, p]) => { const e = document.getElementById(id); e.style.setProperty("--p", p); e.firstElementChild.textContent = Math.round(p) + "%"; });
}
poll(); setInterval(poll, 2500);

// chatbot conversation loop
const chat = document.getElementById("chat");
const script = [["me", "Hi! Need a website"], ["bot", "Sure! Web, app or AI?"], ["me", "AI chatbot + dashboard"], ["bot", "Great choice. Quote ready ✨"]];
const wait = ms => new Promise(r => setTimeout(r, ms));
(async function talk() {
  while (true) {
    chat.innerHTML = "";
    for (const [who, text] of script) {
      if (who === "bot") { chat.insertAdjacentHTML("beforeend", '<div class="typing"><i></i><i></i><i></i></div>'); await wait(1100); chat.lastChild.remove(); }
      else await wait(700);
      chat.insertAdjacentHTML("beforeend", `<div class="msg ${who}">${text}</div>`);
      await wait(900);
    }
    await wait(3000);
  }
})();

// side-card highlight cycle
const items = [...document.querySelectorAll(".sc-item")]; let k = 0;
setInterval(() => { items.forEach((e, i) => e.classList.toggle("hl", i === k)); k = (k + 1) % items.length; }, 1600);
