// Walk-forward backtest of a projected high/low for each stock: how far price is likely to go up and down
// in the next 1, 5 and 10 sessions. This is an extra output; it does not change the touch probabilities,
// MODEL_VERSION or the adoption rule in backtest.mjs.
// node research/range.mjs <outDir> [cacheDir]
//
// For every stock and past session t it forecasts the 10%, 50% and 90% quantiles of
//   high: the highest high of sessions t+1..t+n, as a ratio to the close at t
//   low:  the lowest low of sessions t+1..t+n, as a ratio to the close at t
// using only data up to t (2-year window, as in the app), and scores them on what happened.
// "Projected high" = the 50% quantile = the price with a 50% chance of being touched.
import fs from "node:fs";
import path from "node:path";
import { fetchBars, HORIZONS, WINDOW, pct } from "./lib.mjs";

export const RANGE_VERSION = "range-2026-12";
export const QS = [0.1, 0.5, 0.9];
const out = process.argv[2] || "range";
const cacheDir = process.argv[3] || path.join(out, "bars");
const api = process.env.RADAR5_API || "https://radar5.demingogarciaamanda.workers.dev/api";
const MIN_HISTORY = 250;
const here = path.dirname(new URL(import.meta.url).pathname);
const { symbols } = JSON.parse(fs.readFileSync(path.join(here, "universe.json"), "utf8"));
fs.mkdirSync(cacheDir, { recursive: true });

// ---------- maths ----------
const sd = a => { const m = a.reduce((x, y) => x + y, 0) / a.length; return Math.sqrt(a.reduce((x, y) => x + (y - m) ** 2, 0) / (a.length - 1)); };
// Inverse normal CDF (Acklam).
export function invPhi(p) {
  const a = [-39.69683028665376, 220.9460984245205, -275.9285104469687, 138.357751867269, -30.66479806614716, 2.506628277459239];
  const b = [-54.47609879822406, 161.5858368580409, -155.6989798598866, 66.80131188771972, -13.28068155288572];
  const c = [-0.007784894002430293, -0.3223964580411365, -2.400758277161838, -2.549732539343734, 4.374664141464968, 2.938163982698783];
  const d = [0.007784695709041462, 0.3224671290700398, 2.445134137142996, 3.754408661907416];
  const q0 = 0.02425;
  if (p < q0) { const q = Math.sqrt(-2 * Math.log(p)); return (((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1); }
  if (p > 1 - q0) return -invPhi(1 - p);
  const q = p - 0.5, r = q * q;
  return (((((a[0] * r + a[1]) * r + a[2]) * r + a[3]) * r + a[4]) * r + a[5]) * q / (((((b[0] * r + b[1]) * r + b[2]) * r + b[3]) * r + b[4]) * r + 1);
}
// Same driftless random walk as the app's model(): P(touch L) = 2(1 - Phi(|ln L/S| / (s sqrt n))), solved for L.
// tau = probability that the future high stays below the level (so 1 - tau = touch probability).
export const modelHigh = (s, n, tau) => Math.exp(s * Math.sqrt(n) * invPhi((1 + tau) / 2));
// tau = probability that the future low is at or below the level (touch probability = tau).
export const modelLow = (s, n, tau) => Math.exp(-s * Math.sqrt(n) * invPhi(1 - tau / 2));
const quant = (sorted, q) => { if (!sorted.length) return NaN; const x = q * (sorted.length - 1), i = Math.floor(x), f = x - i; return i + 1 < sorted.length ? sorted[i] * (1 - f) + sorted[i + 1] * f : sorted[i]; };
const pinball = (pred, y, q) => { const e = Math.log(y) - Math.log(pred); return 100 * Math.max(q * e, (q - 1) * e); }; // in log-% points

// ---------- 1. data ----------
const data = {}; const errors = [];
for (const sym of symbols) {
  const f = path.join(cacheDir, sym + ".json");
  if (fs.existsSync(f) && !process.env.REFRESH) { data[sym] = JSON.parse(fs.readFileSync(f, "utf8")); continue; }
  try { data[sym] = await fetchBars(sym, "5y", api); fs.writeFileSync(f, JSON.stringify(data[sym])); }
  catch (e) { errors.push(e.message); }
  await new Promise(r => setTimeout(r, 300));
}

// ---------- 2. rebuild every past forecast ----------
// One row per stock x day x horizon x side, with the raw ingredients each method needs.
const rows = [];
for (const [sym, bars] of Object.entries(data)) {
  const c = bars.map(b => b.close), h = bars.map(b => b.high), l = bars.map(b => b.low), N = bars.length;
  const lr = [NaN]; for (let i = 1; i < N; i++) lr.push(Math.log(c[i] / c[i - 1]));
  const fwd = {}; // fwd[n].hi[i] = max(h[i+1..i+n]) / c[i]
  for (const n of HORIZONS) {
    const hi = Array(N).fill(NaN), lo = Array(N).fill(NaN);
    for (let i = 0; i + n < N; i++) { let x = -Infinity, y = Infinity; for (let j = i + 1; j <= i + n; j++) { x = Math.max(x, h[j]); y = Math.min(y, l[j]); } hi[i] = x / c[i]; lo[i] = y / c[i]; }
    fwd[n] = { hi, lo };
  }
  for (let t = MIN_HISTORY - 1; t < N - 1; t++) {
    const start = Math.max(0, t + 1 - WINDOW);
    const s = sd(lr.slice(t - 59, t + 1));
    let atr = 0; for (let i = t - 13; i <= t; i++) atr += Math.max(h[i], c[i - 1]) - Math.min(l[i], c[i - 1]); atr /= 14;
    for (const n of HORIZONS) {
      if (t + n >= N) continue;
      const end = bars[t + n].date, year = +bars[t].date.slice(0, 4);
      // empirical: same windows as the app's emp(): i in [start, t - n], outcome fully known by t
      const hs = [], ls = []; for (let i = start; i <= t - n; i++) { hs.push(fwd[n].hi[i]); ls.push(fwd[n].lo[i]); }
      hs.sort((a, b) => a - b); ls.sort((a, b) => a - b);
      let ph = -Infinity, pl = Infinity; for (let i = t - n + 1; i <= t; i++) { ph = Math.max(ph, h[i]); pl = Math.min(pl, l[i]); }
      for (const side of ["hi", "lo"]) {
        const srt = side === "hi" ? hs : ls;
        rows.push({ sym, year, end, n, side, y: fwd[n][side][t], s, a: atr / c[t],
          emp: QS.map(q => quant(srt, q)), naive: (side === "hi" ? ph : pl) / c[t] });
      }
    }
  }
}

// ---------- 3. methods ----------
// Each returns [q10, q50, q90] as a ratio to the last close.
const z = r => Math.log(r.y) / (r.s * Math.sqrt(r.n));        // move in volatility units
const za = r => (r.y - 1) / (r.a * Math.sqrt(r.n));           // move in ATR units
function fitScaled(train, f) { const out = {}; for (const side of ["hi", "lo"]) { const v = train.filter(r => r.side === side).map(f).filter(Number.isFinite).sort((a, b) => a - b); out[side] = QS.map(q => quant(v, q)); } return out; }
const METHODS = {
  emp: { label: "Own history (quantiles of past highs/lows, 2-year window)", fit: () => null, pred: (_, r) => r.emp },
  model: { label: "Volatility model inverted (same maths as the app's model %)", fit: () => null,
    pred: (_, r) => QS.map(q => (r.side === "hi" ? modelHigh(r.s, r.n, q) : modelLow(r.s, r.n, q))) },
  pooled: { label: "Pooled: move in volatility units, all stocks, fitted on past years", fit: tr => fitScaled(tr, z),
    pred: (f, r) => f[r.side].map(k => Math.exp(k * r.s * Math.sqrt(r.n))) },
  atr: { label: "ATR 14: move in ATR units, all stocks, fitted on past years", fit: tr => fitScaled(tr, za),
    pred: (f, r) => f[r.side].map(k => 1 + k * r.a * Math.sqrt(r.n)) },
  naive: { label: "Naive: last n-session high/low repeats (median only)", fit: () => null, pred: (_, r) => [NaN, r.naive, NaN] },
};

// ---------- 4. walk-forward by calendar year ----------
const years = [...new Set(rows.map(r => r.year))].sort();
const testYears = years.slice(1).filter(Y => rows.some(r => r.end < `${Y}-01-01`));
const scored = [];
for (const n of HORIZONS) for (const Y of testYears) {
  const train = rows.filter(r => r.n === n && r.end < `${Y}-01-01`), test = rows.filter(r => r.n === n && r.year === Y);
  if (train.length < 2000 || !test.length) continue;
  for (const [k, M] of Object.entries(METHODS)) { const f = M.fit(train); for (const r of test) { const p = M.pred(f, r); if (p.every(x => !Number.isFinite(x))) continue; scored.push({ k, n, Y, side: r.side, sym: r.sym, y: r.y, p }); } }
}

// ---------- 5. scores ----------
const avg = a => a.reduce((x, y) => x + y, 0) / a.length;
function score(d) {
  const o = { n: d.length };
  QS.forEach((q, j) => { const v = d.filter(r => Number.isFinite(r.p[j])); o["cov" + q] = v.length ? avg(v.map(r => +(r.y <= r.p[j]))) : NaN; o["pin" + q] = v.length ? avg(v.map(r => pinball(r.p[j], r.y, q))) : NaN; });
  o.pinball = QS.every(q => Number.isFinite(o["pin" + q])) ? avg(QS.map(q => o["pin" + q])) : NaN;
  o.mae50 = avg(d.map(r => Math.abs(r.y / r.p[1] - 1)));      // typical miss of the projected high/low, as % of the projection
  o.inside = d.every(r => Number.isFinite(r.p[0])) ? avg(d.map(r => +(r.y >= r.p[0] && r.y <= r.p[2]))) : NaN; // should be 80%
  o.width = d.every(r => Number.isFinite(r.p[0])) ? avg(d.map(r => r.p[2] - r.p[0])) : NaN;
  return o;
}
const res = { generated: new Date().toISOString(), version: RANGE_VERSION, symbols: Object.keys(data).length, rows: rows.length, testYears, errors, results: {} };
for (const n of HORIZONS) for (const side of ["hi", "lo"]) for (const k of Object.keys(METHODS)) {
  const d = scored.filter(r => r.k === k && r.n === n && r.side === side); if (!d.length) continue;
  const byYear = {}; for (const Y of testYears) { const e = d.filter(r => r.Y === Y); if (e.length) byYear[Y] = score(e); }
  res.results[`${n}|${side}|${k}`] = { ...score(d), byYear };
}

// ---------- 6. report ----------
fs.mkdirSync(out, { recursive: true });
fs.writeFileSync(path.join(out, "results.json"), JSON.stringify(res, null, 1));
const f2 = x => (Number.isFinite(x) ? x.toFixed(2) : "—");
let md = `# Projected high/low backtest (${RANGE_VERSION})\n\nGenerated ${res.generated.slice(0, 16).replace("T", " ")} UTC. ${res.symbols} stocks, test years ${testYears.join(", ")} (fitted methods use only earlier years).\n\n`;
md += "Projected high = the level with a 50% chance of being reached; the 10%-90% band should contain the real high (or low) 80% of the time. ";
md += "**Coverage** = how often the real value ended at or below each quantile (ideal: 10% / 50% / 90%). **Pinball** = quantile loss in log-% points (lower is better, the main score). **Miss** = average gap between the real high/low and the projected one.\n\n";
for (const n of HORIZONS) for (const side of ["hi", "lo"]) {
  md += `## ${n} session${n > 1 ? "s" : ""}, ${side === "hi" ? "high" : "low"}\n\n| Method | Cases | Cov 10% | Cov 50% | Cov 90% | Inside 10-90 | Band width | Pinball | ${testYears.map(Y => "Pinball " + Y).join(" | ")} | Miss (50%) |\n|---|---|---|---|---|---|---|---|${testYears.map(() => "---|").join("")}---|\n`;
  for (const k of Object.keys(METHODS)) {
    const v = res.results[`${n}|${side}|${k}`]; if (!v) continue;
    md += `| ${METHODS[k].label} | ${v.n.toLocaleString("en-US")} | ${pct(v["cov0.1"])} | ${pct(v["cov0.5"])} | ${pct(v["cov0.9"])} | ${pct(v.inside)} | ${pct(v.width)} | ${f2(v.pinball)} | ${testYears.map(Y => f2(v.byYear[Y] && v.byYear[Y].pinball)).join(" | ")} | ${pct(v.mae50)} |\n`;
  }
  md += "\n";
}
md += "## Caveats\n\n- Same universe and Yahoo data as backtest.mjs, with the same survivorship bias.\n- Forecasts on the same day across stocks are correlated, so case counts overstate the independent evidence.\n";
if (errors.length) md += `\nData errors: ${errors.join("; ")}\n`;
fs.writeFileSync(path.join(out, "results.md"), md);
console.log(md);
