(() => {
"use strict";
const PRESET = ["BOE.AX", "CXL.AX", "DRO.AX", "LTR.AX", "MSB.AX"];
const LS = { list: "radar5.list", api: "radar5.api", sel: "radar5.sel" };
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, m => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));
const get = (k, d) => { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch { return d; } };
const put = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
const dp = p => (p < 1 ? 3 : p < 10 ? 3 : 2);
const fx = (x, d) => (Number.isFinite(x) ? x.toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d }) : "—");
const pc = (x, d = 0) => (Number.isFinite(x) ? (x * 100).toFixed(d) + "%" : "—");
const sgn = (x, d = 2) => (Number.isFinite(x) ? (x >= 0 ? "+" : "") + (x * 100).toFixed(d) + "%" : "—");

const defApi = () => (window.RADAR5_API === "same-origin" ? location.origin + "/api" : (window.RADAR5_API || ""));
let api = (get(LS.api, null) || defApi()).replace(/\/+$/, "");
let list = get(LS.list, PRESET); if (!Array.isArray(list) || !list.length) list = PRESET.slice();
let sel = get(LS.sel, list[0]); if (!list.includes(sel)) sel = list[0];
let N = 5, TF = 126, live = false, timer = null, demo = null, mode = "init";
const D = {}; // sym -> {bars, name, price, prev, cur, exch, tz, period, err, ts}
const alerted = new Set();

/* ---------- maths ---------- */
const erf = x => { const t = 1 / (1 + 0.3275911 * Math.abs(x)); const y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x); return x >= 0 ? y : -y; };
const Phi = x => 0.5 * (1 + erf(x / Math.SQRT2));
const model = (S, L, s, T) => (T > 0 && s > 0 ? Math.min(1, 2 * (1 - Phi(Math.abs(Math.log(L / S)) / (s * Math.sqrt(T))))) : 0);
const sd = a => { const m = a.reduce((x, y) => x + y, 0) / a.length; return Math.sqrt(a.reduce((x, y) => x + (y - m) ** 2, 0) / (a.length - 1)); };
const mean = a => a.reduce((x, y) => x + y, 0) / a.length;
function emp(c, h, l, S, L, n) {
  const r = L / S, m = c.length - n; if (m < 20) return [null, 0]; let k = 0;
  for (let i = 0; i < m; i++) {
    if (r >= 1) { let x = -Infinity; for (let j = i + 1; j <= i + n; j++) x = Math.max(x, h[j]); if (x / c[i] >= r) k++; }
    else { let x = Infinity; for (let j = i + 1; j <= i + n; j++) x = Math.min(x, l[j]); if (x / c[i] <= r) k++; }
  }
  return [k / m, m];
}
// Projected high/low: quantiles of the highest high (lowest low) of the next n sessions, as a ratio to the close,
// over every n-session window in the loaded history (same windows as emp). q50 = 50% chance of being reached.
// Validated in research/range.mjs (RANGE_VERSION range-2026-12, method "Own history").
const quant = (a, q) => { const x = q * (a.length - 1), i = Math.floor(x), f = x - i; return i + 1 < a.length ? a[i] * (1 - f) + a[i + 1] * f : a[i]; };
function projRange(c, h, l, P, n) {
  const m = c.length - n; if (m < 20) return null; const hs = [], ls = [];
  for (let i = 0; i < m; i++) { let x = -Infinity, y = Infinity; for (let j = i + 1; j <= i + n; j++) { x = Math.max(x, h[j]); y = Math.min(y, l[j]); } hs.push(x / c[i]); ls.push(y / c[i]); }
  hs.sort((a, b) => a - b); ls.sort((a, b) => a - b);
  return { n: m, hi: [0.1, 0.5, 0.9].map(q => P * quant(hs, q)), lo: [0.1, 0.5, 0.9].map(q => P * quant(ls, q)) };
}
const cache = new Map();
function analyse(sym) {
  const d = D[sym]; if (!d || !d.bars || d.bars.length < 70) return null;
  const key = sym + "|" + d.bars.length + "|" + d.price; if (cache.has(key)) return cache.get(key);
  const c = d.bars.map(b => b.close), h = d.bars.map(b => b.high), l = d.bars.map(b => b.low);
  const P = Number.isFinite(d.price) ? d.price : c[c.length - 1];
  const r = []; for (let i = 1; i < c.length; i++) r.push(Math.log(c[i] / c[i - 1]));
  const s = sd(r.slice(-60));
  let atr = 0; for (let i = c.length - 14; i < c.length; i++) atr += Math.max(h[i], c[i - 1]) - Math.min(l[i], c[i - 1]); atr /= 14;
  const s20 = mean(c.slice(-20)), s50 = mean(c.slice(-50));
  const mx = n => Math.max(...h.slice(-n)), mn = n => Math.min(...l.slice(-n));
  const raw = [["20-session high", mx(20)], ["60-session high", mx(60)], ["50-session average", s50], ["20-session low", mn(20)], ["60-session low", mn(60)]]
    .filter(x => Number.isFinite(x[1]) && Math.abs(x[1] / P - 1) > 0.004).sort((a, b) => b[1] - a[1]);
  const lv = []; for (const x of raw) if (!lv.some(y => Math.abs(y[1] / x[1] - 1) < 0.015)) lv.push(x);
  const levels = lv.map(([name, L]) => { const o = { name, L, up: L > P, dist: L / P - 1 }; for (const n of [1, 5, 10]) { const [e, m] = emp(c, h, l, P, L, n); o["e" + n] = e; o["n" + n] = m; o["m" + n] = model(P, L, s, n); } return o; });
  const reg = P > s50 && s20 > s50 ? "up" : P < s50 && s20 < s50 ? "down" : "flat";
  const ks = [0.25, 0.5, 0.75, 1, 1.25, 1.5, 2], acc = ks.map(() => ({ p: 0, o: 0, n: 0 }));
  for (let i = 61; i < c.length - 5; i++) {
    const si = sd(r.slice(i - 60, i)); if (!(si > 0)) continue; let H = -Infinity, Lo = Infinity;
    for (let j = i + 1; j <= i + 5; j++) { H = Math.max(H, h[j]); Lo = Math.min(Lo, l[j]); }
    ks.forEach((k, q) => { const f = Math.exp(k * si * Math.sqrt(5)), p = model(1, f, si, 5); acc[q].p += 2 * p; acc[q].o += (H >= c[i] * f) + (Lo <= c[i] / f); acc[q].n += 2; });
  }
  const cal = acc.filter(a => a.n).map(a => ({ p: a.p / a.n, o: a.o / a.n, n: a.n }));
  const mae = cal.length ? mean(cal.map(a => Math.abs(a.p - a.o))) : NaN;
  const rng = {}; for (const n of [1, 5, 10]) rng[n] = projRange(c, h, l, P, n);
  const res = { P, s, atr, s20, s50, reg, levels, rng, cal, mae, ret20: c[c.length - 1] / c[c.length - 21] - 1, n: c.length, sma20: [], sma50: [] };
  cache.set(key, res); return res;
}
const SIG = { down: ["s-down", "#f0525f", "Don't buy"], flat: ["s-flat", "#e9b949", "Wait"], up: ["s-up", "#2ebd85", "Watch for entry"] };
function why(a) {
  const sup = a.levels.find(x => !x.up), res = [...a.levels].reverse().find(x => x.up), d = dp(a.P);
  const t = a.reg === "down" ? "Daily trend is down: price and the 20-session average are below the 50-session average."
    : a.reg === "up" ? "Daily trend is up, but no buy rule has been validated yet, so this is a watch, not a buy."
    : "No clear trend: price and averages are mixed.";
  const p = []; if (res) p.push(`above, ${res.name} at ${fx(res.L, d)} (${pc(res.e5)} within 5 sessions)`); if (sup) p.push(`below, ${sup.name} at ${fx(sup.L, d)} (${pc(sup.e5)})`);
  return t + (p.length ? " Watch " + p.join("; ") + "." : "");
}

/* ---------- data ---------- */
function parseYahoo(j) {
  const r = j && j.chart && j.chart.result && j.chart.result[0]; if (!r) throw new Error((j && j.chart && j.chart.error && j.chart.error.description) || "No data");
  const q = r.indicators.quote[0], t = r.timestamp || [], m = r.meta || {}; const bars = [];
  for (let i = 0; i < t.length; i++) { const o = q.open[i], h = q.high[i], l = q.low[i], c = q.close[i]; if ([o, h, l, c].every(Number.isFinite) && c > 0) bars.push({ time: t[i], open: o, high: Math.max(h, o, c), low: Math.min(l, o, c), close: c, volume: q.volume ? q.volume[i] || 0 : 0 }); }
  const price = Number.isFinite(m.regularMarketPrice) ? m.regularMarketPrice : bars.length ? bars[bars.length - 1].close : NaN;
  if (bars.length) bars[bars.length - 1].close = price, bars[bars.length - 1].high = Math.max(bars[bars.length - 1].high, price), bars[bars.length - 1].low = Math.min(bars[bars.length - 1].low, price);
  const prev = bars.length > 1 ? bars[bars.length - 2].close : NaN;
  return { bars, price, prev, name: String(m.longName || m.shortName || ""), cur: String(m.currency || ""), exch: String(m.fullExchangeName || m.exchangeName || ""), period: m.currentTradingPeriod && m.currentTradingPeriod.regular, mtime: m.regularMarketTime, ts: Date.now() };
}
async function loadDemo() { if (!demo) { const r = await fetch("demo.json"); demo = await r.json(); } return demo; }
async function fetchSym(sym) {
  if (!api) {
    const dm = await loadDemo(); const b = dm[sym];
    if (!b) { D[sym] = { err: "Not in demo data. Connect your data server in Settings." }; return; }
    const bars = b.map(x => ({ time: x[0], open: x[1], high: x[2], low: x[3], close: x[4], volume: 0 }));
    D[sym] = { bars, price: bars[bars.length - 1].close, prev: bars[bars.length - 2].close, name: "", cur: "AUD", exch: "ASX (demo)", ts: Date.now(), demo: true }; return;
  }
  try {
    const r = await fetch(`${api}/chart?symbol=${encodeURIComponent(sym)}&range=2y&interval=1d`, { cache: "default" });
    const j = await r.json().catch(() => null);
    if (!r.ok) throw new Error(j && j.error ? "Server: " + j.error : "Server error " + r.status);
    D[sym] = parseYahoo(j);
    if (D[sym].bars.length < 70) D[sym].err = "Not enough history (needs 70 sessions).";
  } catch (e) { D[sym] = { ...(D[sym] || {}), err: e.message || "Could not load" }; }
}
async function refreshAll() {
  status(api ? "" : "demo", api ? "Updating…" : "Demo data");
  await Promise.all(list.map(fetchSym));
  const ok = list.filter(s => D[s] && D[s].bars && !D[s].err).length;
  if (!api) { mode = "demo"; status("demo", "Demo data · 27 Nov 2026"); banner('Demo mode: showing saved data from 27 Nov 2026. <button type="button" data-open="set">Connect your data server</button> to get live prices and any symbol.'); }
  else if (!ok) { mode = "err"; status("err", "No data"); banner('Could not reach the data server. Check its address in <button type="button" data-open="set">Settings</button>.'); }
  else { mode = "live"; status("ok", "Updated " + new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })); banner(""); }
  render(); checkAlerts();
}
async function search(q) {
  if (!api) return [];
  try { const r = await fetch(`${api}/search?q=${encodeURIComponent(q)}`); const j = await r.json(); return (j.quotes || []).filter(x => x.symbol && (x.quoteType === "EQUITY" || x.quoteType === "ETF")).slice(0, 8); } catch { return []; }
}

/* ---------- UI ---------- */
function status(cls, t) { $("dot").className = "dot " + (cls || ""); $("stx").textContent = t; }
function banner(html) { $("banner").innerHTML = html; }
function market(d) {
  const p = d && d.period; if (!p) return "";
  const now = Date.now() / 1000; return now >= p.start && now < p.end ? "Market open" : "Market closed";
}
function renderList() {
  $("wlc").textContent = list.length + " / 5";
  $("wl").innerHTML = list.map(s => {
    const d = D[s] || {}, a = analyse(s), ch = d.price / d.prev - 1, g = a ? SIG[a.reg] : null;
    return `<li role="option" tabindex="0" data-s="${esc(s)}" aria-selected="${s === sel}"><span class="sym">${esc(s)}</span><span class="px">${a ? fx(a.P, dp(a.P)) : d.err ? "—" : "…"}</span>
<span class="nm">${g ? `<span class="sig ${g[0]}">${g[2]}</span>` : esc(d.err ? "No data" : d.name || "")}</span><span class="ch ${ch >= 0 ? "up" : "down"}">${Number.isFinite(ch) ? sgn(ch) : ""}</span>
<button class="x" type="button" data-rm="${esc(s)}" aria-label="Remove ${esc(s)}">✕</button></li>`;
  }).join("") || '<li class="empty">Add up to 5 symbols with the search box.</li>';
}
function renderBrief() {
  $("brief").innerHTML = list.map(s => {
    const d = D[s] || {}, a = analyse(s); if (!a) return `<tr data-s="${esc(s)}"><td>${esc(s)}</td><td colspan="8" class="mut">${esc(d.err || "Loading…")}</td></tr>`;
    const k = dp(a.P), res = [...a.levels].reverse().find(x => x.up), sup = a.levels.find(x => !x.up), ch = d.price / d.prev - 1, g = SIG[a.reg];
    return `<tr data-s="${esc(s)}"><td><b>${esc(s)}</b></td><td>${fx(a.P, k)}</td><td class="${ch >= 0 ? "up" : "down"}">${sgn(ch)}</td><td><span class="sig ${g[0]}">${g[2]}</span></td>
<td>${res ? fx(res.L, k) : "—"}</td><td class="up">${res ? pc(res.e5) : ""}</td><td>${sup ? fx(sup.L, k) : "—"}</td><td class="down">${sup ? pc(sup.e5) : ""}</td><td>${fx(a.P * Math.exp(-a.s), k)} – ${fx(a.P * Math.exp(a.s), k)}</td></tr>`;
  }).join("");
}
function renderSide() {
  const d = D[sel] || {}, a = analyse(sel);
  $("hsym").textContent = sel || "—"; $("hname").textContent = d.name || "";
  if (!a) { $("hpx").textContent = ""; $("hch").textContent = ""; $("hmkt").textContent = d.err || ""; $("sigtxt").textContent = "—"; $("why").textContent = d.err || "Loading…"; ["probs", "kv", "rng"].forEach(i => $(i).innerHTML = ""); $("pnote").textContent = ""; $("rnote").textContent = ""; $("fiab").textContent = ""; $("cal").querySelector("svg").innerHTML = ""; return; }
  const k = dp(a.P), ch = d.price / d.prev - 1;
  $("hpx").textContent = fx(a.P, k) + (d.cur ? " " + d.cur : ""); $("hch").textContent = sgn(ch); $("hch").className = ch >= 0 ? "up" : "down";
  $("hmkt").textContent = [d.demo ? "Demo data" : market(d), d.exch].filter(Boolean).join(" · ");
  const g = SIG[a.reg]; $("sigdot").style.background = g[1]; $("sigtxt").textContent = g[2]; $("why").textContent = why(a);
  $("probs").innerHTML = a.levels.map(x => {
    const e = x["e" + N], m = x["m" + N], v = e ?? m, gap = e != null && Math.abs(e - m) > 0.2;
    return `<div class="pr"><div class="l">${esc(x.name)} · ${fx(x.L, k)}<small>${sgn(x.dist, 1)} away · model ${pc(m)}${gap ? " · large gap" : ""}</small></div><div class="v ${x.up ? "up" : "down"}">${pc(v)}</div><div class="bar"><span style="width:${Math.round((v || 0) * 100)}%;background:${x.up ? "var(--up)" : "var(--down)"}"></span></div></div>`;
  }).join("") || '<p class="note">No nearby levels.</p>';
  const n = a.levels[0] ? a.levels[0]["n" + N] : 0;
  $("pnote").textContent = `Historical frequency over ${n} windows of ${N === 1 ? "1 session" : N + " sessions"} (${a.n} sessions of data).`;
  renderRange(a, k);
  $("kv").innerHTML = [["Expected range today", `${fx(a.P * Math.exp(-a.s), k)} – ${fx(a.P * Math.exp(a.s), k)}`], ["Expected range 5D", `${fx(a.P * Math.exp(-a.s * Math.sqrt(5)), k)} – ${fx(a.P * Math.exp(a.s * Math.sqrt(5)), k)}`], ["Daily volatility", pc(a.s, 1)], ["ATR 14", fx(a.atr, k)], ["20-session change", sgn(a.ret20, 1)], ["SMA 20 / 50", `${fx(a.s20, k)} / ${fx(a.s50, k)}`]]
    .map(x => `<div class="kv"><span>${x[0]}</span><b>${esc(x[1])}</b></div>`).join("");
  const q = a.mae < 0.05 ? "Good" : a.mae < 0.1 ? "Fair" : "Poor";
  $("fiab").textContent = `${q}: on average the model is ${Math.round(a.mae * 100)} points away from what actually happened in this stock.${a.mae >= 0.1 ? " Trust the historical frequency more than the model." : ""}`;
  drawCal(a);
}
function renderRange(a, k) {
  const r = a.rng && a.rng[N], hz = N === 1 ? "today" : `in ${N} sessions`;
  $("rtitle").textContent = `Projected high and low ${hz}`;
  if (!r) { $("rng").innerHTML = '<p class="note">Not enough history.</p>'; $("rnote").textContent = ""; return; }
  const row = (name, v, up) => `<div class="pr"><div class="l">${name}<small>80% range ${fx(Math.min(v[0], v[2]), k)} – ${fx(Math.max(v[0], v[2]), k)}</small></div><div class="v ${up ? "up" : "down"}">${fx(v[1], k)}<small>${sgn(v[1] / a.P - 1, 1)}</small></div></div>`;
  $("rng").innerHTML = row("Projected high", r.hi, true) + row("Projected low", r.lo, false);
  $("rnote").textContent = `The projected high is reached in half of past ${N === 1 ? "sessions" : N + "-session windows"} (${r.n} windows); the real high stayed inside the 80% range about 8 times in 10 in the backtest. Extra information: it does not change the probabilities above.`;
}
function drawCal(a) {
  const s = $("cal").querySelector("svg"), W = s.clientWidth, H = s.clientHeight; if (!W || !a) return;
  const m = { l: 34, r: 8, t: 8, b: 22 }, X = v => m.l + v * (W - m.l - m.r), Y = v => H - m.b - v * (H - m.t - m.b);
  let g = ""; [0, 0.5, 1].forEach(v => { g += `<line x1="${m.l}" x2="${W - m.r}" y1="${Y(v)}" y2="${Y(v)}" stroke="#262c37"/><text x="${m.l - 6}" y="${Y(v) + 4}" font-size="11" text-anchor="end" fill="#8a93a3">${v * 100}%</text><text x="${X(v)}" y="${H - 6}" font-size="11" text-anchor="middle" fill="#8a93a3">${v * 100}%</text>`; });
  g += `<line x1="${X(0)}" y1="${Y(0)}" x2="${X(1)}" y2="${Y(1)}" stroke="#5d6575" stroke-dasharray="4 4"/>`;
  a.cal.forEach(p => { g += `<circle cx="${X(p.p)}" cy="${Y(p.o)}" r="4.5" fill="#4c8dff"><title>Predicted ${pc(p.p)}, happened ${pc(p.o)} (${p.n} cases)</title></circle>`; });
  s.innerHTML = g;
}

/* ---------- chart ---------- */
let chart = null, candle = null, vol = null, l20 = null, l50 = null, plines = [], rlines = [];
function initChart() {
  const LW = window.LightweightCharts; if (!LW) { $("chart").innerHTML = '<p class="empty">Chart library failed to load.</p>'; return; }
  chart = LW.createChart($("chart"), { autoSize: true, layout: { background: { type: "solid", color: "#0e1014" }, textColor: "#8a93a3", fontFamily: "Inter, system-ui, sans-serif", fontSize: 11 },
    grid: { vertLines: { color: "#1a1f27" }, horzLines: { color: "#1a1f27" } }, rightPriceScale: { borderColor: "#262c37" }, timeScale: { borderColor: "#262c37" }, crosshair: { mode: 0 } });
  candle = chart.addCandlestickSeries({ upColor: "#2ebd85", downColor: "#f0525f", borderUpColor: "#2ebd85", borderDownColor: "#f0525f", wickUpColor: "#2ebd85", wickDownColor: "#f0525f" });
  vol = chart.addHistogramSeries({ priceScaleId: "vol", priceFormat: { type: "volume" }, lastValueVisible: false, priceLineVisible: false });
  chart.priceScale("vol").applyOptions({ scaleMargins: { top: 0.82, bottom: 0 } });
  l20 = chart.addLineSeries({ color: "#f1cf73", lineWidth: 1, priceLineVisible: false, lastValueVisible: false, crosshairMarkerVisible: false });
  l50 = chart.addLineSeries({ color: "#b28cff", lineWidth: 1, priceLineVisible: false, lastValueVisible: false, crosshairMarkerVisible: false });
}
function drawChart() {
  if (!chart) return; const d = D[sel], a = analyse(sel);
  plines.forEach(p => candle.removePriceLine(p)); plines = [];
  if (!d || !d.bars || !a) { candle.setData([]); vol.setData([]); l20.setData([]); l50.setData([]); return; }
  const k = dp(a.P), bars = d.bars;
  candle.applyOptions({ priceFormat: { type: "price", precision: k, minMove: 1 / 10 ** k } });
  candle.setData(bars.map(b => ({ time: b.time, open: b.open, high: b.high, low: b.low, close: b.close })));
  vol.setData(bars.map(b => ({ time: b.time, value: b.volume, color: b.close >= b.open ? "rgba(46,189,133,.35)" : "rgba(240,82,95,.35)" })));
  const sma = n => bars.map((b, i) => i < n - 1 ? null : { time: b.time, value: mean(bars.slice(i - n + 1, i + 1).map(x => x.close)) }).filter(Boolean);
  l20.setData(sma(20)); l50.setData(sma(50));
  a.levels.forEach(x => plines.push(candle.createPriceLine({ price: x.L, color: x.up ? "#2ebd85" : "#f0525f", lineWidth: 1, lineStyle: 2, axisLabelVisible: true, title: x.name.replace("-session", "") })));
  drawRange(a);
  const from = Math.max(0, bars.length - Math.min(TF, bars.length));
  chart.timeScale().setVisibleLogicalRange({ from, to: bars.length + 3 });
}
function drawRange(a) {
  if (!candle) return; rlines.forEach(p => candle.removePriceLine(p)); rlines = [];
  const r = a && a.rng && a.rng[N]; if (!r) return; const t = N === 1 ? "1D" : N + "D";
  rlines.push(candle.createPriceLine({ price: r.hi[1], color: "#2ebd85", lineWidth: 1, lineStyle: 1, axisLabelVisible: true, title: "proj. high " + t }));
  rlines.push(candle.createPriceLine({ price: r.lo[1], color: "#f0525f", lineWidth: 1, lineStyle: 1, axisLabelVisible: true, title: "proj. low " + t }));
}
function render() { renderList(); renderBrief(); renderSide(); drawChart(); }

/* ---------- alerts ---------- */
async function notify(t) {
  const el = document.createElement("div"); el.className = "toast"; el.textContent = t; $("toasts").prepend(el); setTimeout(() => el.remove(), 30000);
  try { if ("Notification" in window && Notification.permission === "granted") { const reg = await navigator.serviceWorker?.getRegistration(); if (reg) reg.showNotification("Radar5", { body: t, icon: "icon-192.png", tag: t }); else new Notification("Radar5", { body: t }); } } catch {}
}
function checkAlerts() {
  if (!live || mode !== "live") return;
  for (const s of list) { const a = analyse(s); if (!a) continue; for (const x of a.levels) { const key = s + x.name + x.L.toFixed(4); if (Math.abs(a.P / x.L - 1) < 0.005 && !alerted.has(key)) { alerted.add(key); notify(`${s} is at the ${x.name} (${fx(x.L, dp(a.P))}). Last ${fx(a.P, dp(a.P))}.`); } } }
}
function setLive(v) {
  live = v; $("liveb").setAttribute("aria-pressed", v); clearInterval(timer);
  if (v) { timer = setInterval(() => { if (document.visibilityState === "visible") refreshAll(); }, 5 * 60e3); notify(mode === "live" ? "Alerts on: checking prices every 5 minutes while the app is open. If you close the app, nothing is watched." : "Alerts need live data: connect your data server in Settings."); }
}

/* ---------- events ---------- */
function select(s) { sel = s; put(LS.sel, s); render(); }
$("wl").addEventListener("click", e => { const rm = e.target.closest("[data-rm]"); if (rm) { e.stopPropagation(); list = list.filter(x => x !== rm.dataset.rm); put(LS.list, list); if (sel === rm.dataset.rm) sel = list[0] || ""; render(); return; } const li = e.target.closest("li[data-s]"); if (li) select(li.dataset.s); });
$("wl").addEventListener("keydown", e => { const li = e.target.closest("li[data-s]"); if (li && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); select(li.dataset.s); } });
$("brief").addEventListener("click", e => { const tr = e.target.closest("tr[data-s]"); if (tr) select(tr.dataset.s); });
$("hz").addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; N = +b.dataset.n; $("hz").querySelectorAll("button").forEach(x => x.setAttribute("aria-pressed", x === b)); renderSide(); drawRange(analyse(sel)); });
$("tfs").addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; TF = +b.dataset.tf; $("tfs").querySelectorAll("button").forEach(x => x.setAttribute("aria-pressed", x === b)); drawChart(); });
$("liveb").addEventListener("click", () => setLive(!live));
async function addSym(s) {
  s = s.trim().toUpperCase(); if (!s) return; $("res").innerHTML = ""; $("q").value = "";
  if (list.includes(s)) { select(s); return; }
  if (list.length >= 5) { notify("Your watchlist already has 5 symbols. Remove one first (✕ next to it)."); return; }
  list.push(s); put(LS.list, list); sel = s; render(); await fetchSym(s); render();
}
let st = null;
$("q").addEventListener("input", () => {
  clearTimeout(st); const q = $("q").value.trim(); if (q.length < 1) { $("res").innerHTML = ""; return; }
  st = setTimeout(async () => {
    const r = await search(q);
    const own = `<button type="button" data-add="${esc(q.toUpperCase())}"><b>${esc(q.toUpperCase())}</b><span>Add this exact symbol</span><small>${api ? "" : "demo: BOE.AX, CXL.AX, DRO.AX, LTR.AX, MSB.AX"}</small></button>`;
    $("res").innerHTML = r.map(x => `<button type="button" data-add="${esc(x.symbol)}"><b>${esc(x.symbol)}</b><span>${esc(x.shortname || x.longname || "")}</span><small>${esc(x.exchDisp || "")}</small></button>`).join("") + own;
  }, 280);
});
$("q").addEventListener("keydown", e => { if (e.key === "Enter") { e.preventDefault(); const f = $("res").querySelector("[data-add]"); addSym(f ? f.dataset.add : $("q").value); } if (e.key === "Escape") $("res").innerHTML = ""; });
$("res").addEventListener("click", e => { const b = e.target.closest("[data-add]"); if (b) addSym(b.dataset.add); });
document.addEventListener("click", e => { if (!e.target.closest(".search")) $("res").innerHTML = ""; const o = e.target.closest("[data-open=set]"); if (o) openSet(); });
function openSet() { $("api").value = api; $("apimsg").textContent = api ? "Connected server." : "Leave empty to use the built-in data server."; $("dlg").showModal(); }
$("setb").addEventListener("click", openSet);
$("testb").addEventListener("click", async () => {
  const u = $("api").value.trim().replace(/\/+$/, ""); if (!u) { $("apimsg").textContent = "Enter the address first."; return; }
  $("apimsg").textContent = "Testing…";
  try { const r = await fetch(`${u}/chart?symbol=BOE.AX&range=5d&interval=1d`); const j = await r.json(); parseYahoo(j); $("apimsg").textContent = "It works: live data received."; }
  catch (e) { $("apimsg").textContent = "No luck: " + (e.message || "could not connect") + ". Check the address and that the Worker code is deployed."; }
});
$("setf").addEventListener("submit", () => { api = $("api").value.trim().replace(/\/+$/, ""); put(LS.api, api); cache.clear(); refreshAll(); });
$("resetb").addEventListener("click", () => { list = PRESET.slice(); put(LS.list, list); sel = list[0]; $("dlg").close(); refreshAll(); });
$("notb").addEventListener("click", async () => { if (!("Notification" in window)) { $("apimsg").textContent = "This browser does not support notifications here. On iPhone, add the app to the Home Screen first."; return; } const p = await Notification.requestPermission(); $("notb").textContent = p === "granted" ? "Notifications enabled" : "Notifications blocked"; });
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible" && mode === "live" && D[sel] && Date.now() - (D[sel].ts || 0) > 5 * 60e3) refreshAll(); });
new ResizeObserver(() => { const a = analyse(sel); if (a) drawCal(a); }).observe($("cal"));
if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => {});
if (matchMedia("(max-width:520px)").matches) $("q").placeholder = "Add symbol";
if (!get("radar5.ack", false)) { $("ack").showModal(); }
$("ackb").addEventListener("click", () => { put("radar5.ack", true); $("ack").close(); });
initChart(); render(); refreshAll();
})();
