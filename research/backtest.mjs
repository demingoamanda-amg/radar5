// Walk-forward backtest of the app's touch probabilities on the fixed universe.
// node research/backtest.mjs <outDir> [cacheDir]
// For every stock and every past session t, it rebuilds exactly what the app would have shown that day
// (2-year window ending at t), then checks what happened in the next 1, 5 and 10 sessions.
// Candidate improvements are fitted only on years before the test year and scored on the test year,
// so every score is on data the candidate has not seen.
import fs from "node:fs";
import path from "node:path";
import { analyse, touched, fetchBars, HORIZONS, WINDOW, brier, logloss, calibration, pct, clip } from "./lib.mjs";

const out = process.argv[2] || "backtest";
const cacheDir = process.argv[3] || path.join(out, "bars");
const api = process.env.RADAR5_API || "https://radar5.demingogarciaamanda.workers.dev/api";
const MIN_GAIN = 0.01; // a candidate must also cut the Brier score by at least 1% to be worth changing the app
const MIN_HISTORY = 250; // sessions of history needed before we score a day (the app needs 70; 250 keeps estimates stable)
const here = path.dirname(new URL(import.meta.url).pathname);
const { symbols } = JSON.parse(fs.readFileSync(path.join(here, "universe.json"), "utf8"));
fs.mkdirSync(cacheDir, { recursive: true });

// ---------- 1. data ----------
const data = {}; const errors = [];
for (const sym of symbols) {
  const f = path.join(cacheDir, sym + ".json");
  if (fs.existsSync(f) && !process.env.REFRESH) { data[sym] = JSON.parse(fs.readFileSync(f, "utf8")); continue; }
  try { data[sym] = await fetchBars(sym, "5y", api); fs.writeFileSync(f, JSON.stringify(data[sym])); }
  catch (e) { errors.push(e.message); }
  await new Promise(r => setTimeout(r, 300));
}

// ---------- 2. rebuild every past prediction ----------
const rows = [];
for (const [sym, bars] of Object.entries(data)) {
  for (let t = MIN_HISTORY - 1; t < bars.length - 1; t++) {
    const a = analyse(bars.slice(Math.max(0, t + 1 - WINDOW), t + 1)); if (!a) continue;
    for (const lv of a.levels) for (const n of HORIZONS) {
      const y = touched(bars, t, lv.L, lv.up, n); if (y == null) continue;
      const e = lv["e" + n], m = lv["m" + n];
      rows.push({ sym, date: bars[t].date, end: bars[t + n].date, year: +bars[t].date.slice(0, 4), n, y, up: lv.up ? 1 : 0, reg: a.reg, e: e ?? m, m, dist: lv.dist, z: Math.abs(Math.log(1 + lv.dist)) / (a.s * Math.sqrt(n)) });
    }
  }
}

// ---------- 3. candidates ----------
const logit = p => Math.log(clip(p) / (1 - clip(p)));
const feats = r => [1, logit(r.e), logit(r.m), r.up, r.reg === "up" ? 1 : 0, r.reg === "down" ? 1 : 0, r.up * (r.reg === "up" ? 1 : 0), r.up * (r.reg === "down" ? 1 : 0)];
const FEATS = ["intercept", "logit(historical)", "logit(model)", "level above", "trend up", "trend down", "above x up", "above x down"];
function solve(A, b) { // Gaussian elimination with partial pivoting
  const n = b.length, M = A.map((r, i) => [...r, b[i]]);
  for (let i = 0; i < n; i++) {
    let p = i; for (let k = i + 1; k < n; k++) if (Math.abs(M[k][i]) > Math.abs(M[p][i])) p = k;
    [M[i], M[p]] = [M[p], M[i]];
    for (let k = i + 1; k < n; k++) { const f = M[k][i] / M[i][i]; for (let j = i; j <= n; j++) M[k][j] -= f * M[i][j]; }
  }
  const x = Array(n).fill(0); for (let i = n - 1; i >= 0; i--) { let s = M[i][n]; for (let j = i + 1; j < n; j++) s -= M[i][j] * x[j]; x[i] = s / M[i][i]; }
  return x;
}
function fitLogit(train, ridge = 1) { // Newton/IRLS with a small ridge penalty
  const X = train.map(feats), k = X[0].length; let w = Array(k).fill(0);
  for (let it = 0; it < 25; it++) {
    const H = Array.from({ length: k }, () => Array(k).fill(0)), g = Array(k).fill(0);
    for (let i = 0; i < X.length; i++) {
      const x = X[i]; let z = 0; for (let j = 0; j < k; j++) z += w[j] * x[j];
      const p = 1 / (1 + Math.exp(-z)), d = p * (1 - p), r = train[i].y - p;
      for (let j = 0; j < k; j++) { g[j] += r * x[j]; for (let l = j; l < k; l++) H[j][l] += d * x[j] * x[l]; }
    }
    for (let j = 0; j < k; j++) { g[j] -= ridge * w[j] * (j ? 1 : 0); H[j][j] += ridge * (j ? 1 : 0); for (let l = 0; l < j; l++) H[j][l] = H[l][j]; }
    const step = solve(H, g); w = w.map((v, j) => v + step[j]);
    if (Math.max(...step.map(Math.abs)) < 1e-6) break;
  }
  return w;
}
const predLogit = (w, r) => { const x = feats(r); let z = 0; for (let j = 0; j < x.length; j++) z += w[j] * x[j]; return 1 / (1 + Math.exp(-z)); };
function fitBlend(train) { let best = [Infinity, 1]; for (let k = 0; k <= 20; k++) { const w = k / 20; let s = 0; for (const r of train) s += brier(w * r.e + (1 - w) * r.m, r.y); if (s < best[0]) best = [s, w]; } return best[1]; }

// Pooled: how often levels at a given distance (in volatility units) were touched across ALL stocks in the
// training years, by direction and trend. This is the "learn from the 32 stocks together" candidate.
const ZB = [0, 0.25, 0.5, 0.75, 1, 1.25, 1.5, 1.75, 2, 2.5, 3, 4, Infinity];
const cell = r => `${r.up}|${r.reg}|${ZB.findIndex((z, i) => r.z >= z && r.z < ZB[i + 1])}`;
function fitPooled(train) { const t = {}; for (const r of train) { const c = (t[cell(r)] ||= [0, 0]); c[0] += r.y; c[1]++; } const all = train.reduce((s, r) => s + r.y, 0) / train.length; return { t, all }; }
const predPooled = (f, r) => { const c = f.t[cell(r)]; return c ? (c[0] + 20 * f.all) / (c[1] + 20) : f.all; };
function fitPoolBlend(train) { const f = fitPooled(train); let best = [Infinity, 1]; for (let k = 0; k <= 20; k++) { const w = k / 20; let s = 0; for (const r of train) s += brier(w * r.e + (1 - w) * predPooled(f, r), r.y); if (s < best[0]) best = [s, w]; } return { f, w: best[1] }; }

const METHODS = {
  app: { label: "App today (historical frequency)", fit: () => null, pred: (_, r) => r.e },
  model: { label: "Volatility model only", fit: () => null, pred: (_, r) => r.m },
  blend: { label: "Blend of both (weight fitted on past)", fit: fitBlend, pred: (w, r) => w * r.e + (1 - w) * r.m },
  logit: { label: "Recalibrated (logistic on both + trend)", fit: fitLogit, pred: predLogit },
  pooled: { label: "Pooled across all stocks (distance in vol units, direction, trend)", fit: fitPooled, pred: predPooled },
  poolblend: { label: "Blend of own history and pooled (weight fitted on past)", fit: fitPoolBlend, pred: (g, r) => g.w * r.e + (1 - g.w) * predPooled(g.f, r) },
};

// ---------- 4. walk-forward by calendar year ----------
const years = [...new Set(rows.map(r => r.year))].sort();
const testYears = years.filter(Y => rows.some(r => r.year < Y && r.end < `${Y}-01-01`) && years.indexOf(Y) >= 1);
const scored = []; const fits = {};
for (const n of HORIZONS) for (const Y of testYears) {
  const train = rows.filter(r => r.n === n && r.end < `${Y}-01-01`); // purge: outcome known before the test year starts
  const test = rows.filter(r => r.n === n && r.year === Y);
  if (train.length < 2000 || !test.length) continue;
  for (const [k, M] of Object.entries(METHODS)) {
    const w = M.fit(train); fits[`${k}|${n}|${Y}`] = w;
    for (const r of test) scored.push({ k, n, Y, sym: r.sym, y: r.y, p: M.pred(w, r), reg: r.reg, up: r.up });
  }
}

// ---------- 5. scores ----------
const agg = (arr, f) => arr.reduce((s, r) => s + f(r), 0) / arr.length;
const res = { generated: new Date().toISOString(), symbols: Object.keys(data).length, rows: rows.length, testYears, errors, horizons: {} };
const rng = (() => { let s = 42; return () => (s = (s * 1664525 + 1013904223) % 4294967296) / 4294967296; })();
for (const n of HORIZONS) {
  const H = res.horizons[n] = { methods: {} };
  const app = scored.filter(r => r.k === "app" && r.n === n);
  if (!app.length) continue;
  for (const k of Object.keys(METHODS)) {
    const s = scored.filter(r => r.k === k && r.n === n);
    const byYear = {}; for (const Y of testYears) { const d = s.filter(r => r.Y === Y); if (d.length) byYear[Y] = { n: d.length, brier: agg(d, r => brier(r.p, r.y)) }; }
    // per-stock Brier difference vs the app, bootstrapped over stocks (stocks move together, so rows are not independent)
    const per = {}; for (let i = 0; i < s.length; i++) { const a = app[i]; const q = (per[s[i].sym] ||= { d: 0, c: 0 }); q.d += brier(s[i].p, s[i].y) - brier(a.p, a.y); q.c++; }
    const st = Object.values(per), boot = [];
    for (let b = 0; b < 1000; b++) { let d = 0, c = 0; for (let j = 0; j < st.length; j++) { const q = st[Math.floor(rng() * st.length)]; d += q.d; c += q.c; } boot.push(d / c); }
    boot.sort((x, y) => x - y);
    H.methods[k] = { label: METHODS[k].label, n: s.length, brier: agg(s, r => brier(r.p, r.y)), logloss: agg(s, r => logloss(r.p, r.y)), avgPred: agg(s, r => r.p), happened: agg(s, r => r.y), byYear,
      diffVsApp: st.reduce((x, q) => x + q.d, 0) / st.reduce((x, q) => x + q.c, 0), ci95: [boot[25], boot[974]], calibration: calibration(s.map(r => ({ ...r, pp: r.p })), "pp") };
    const yrs = Object.keys(byYear);
    H.methods[k].winsEveryYear = k !== "app" && yrs.length > 0 && yrs.every(Y => byYear[Y].brier < H.methods.app.byYear[Y].brier);
    H.methods[k].adopt = H.methods[k].winsEveryYear && boot[974] < 0 && H.methods[k].diffVsApp <= -MIN_GAIN * H.methods.app.brier;
  }
}

// final fit on all data for any adopted candidate (this is what would go into the app)
const candidate = { generated: res.generated, note: "Fitted on all backtest years. Only horizons where a candidate beat the app in every test year and with 95% confidence.", horizons: {} };
for (const n of HORIZONS) {
  const H = res.horizons[n]; if (!H || !H.methods.app) continue;
  const best = Object.entries(H.methods).filter(([, v]) => v.adopt).sort((a, b) => a[1].brier - b[1].brier)[0];
  if (!best) continue;
  const all = rows.filter(r => r.n === n), w = METHODS[best[0]].fit(all);
  candidate.horizons[n] = best[0] === "logit" ? { method: "logit", features: FEATS, weights: w }
    : best[0] === "pooled" ? { method: "pooled", zBins: ZB.slice(0, -1), table: w.t, overall: w.all, prior: 20 }
    : best[0] === "poolblend" ? { method: "poolblend", weight_historical: w.w, zBins: ZB.slice(0, -1), table: w.f.t, overall: w.f.all, prior: 20 }
    : { method: best[0], weight_historical: w };
}

// ---------- 6. report ----------
fs.mkdirSync(out, { recursive: true });
fs.writeFileSync(path.join(out, "results.json"), JSON.stringify(res, null, 1));
fs.writeFileSync(path.join(out, "candidate_model.json"), JSON.stringify(candidate, null, 1));
const f4 = x => x.toFixed(4);
let md = `# Walk-forward backtest\n\nGenerated ${res.generated.slice(0, 16).replace("T", " ")} UTC. ${res.symbols} stocks, ${rows.length.toLocaleString("en-US")} past predictions rebuilt (stock x day x level x horizon). Test years: ${testYears.join(", ")}; each one is scored with candidates fitted only on earlier years.\n\n`;
md += "Brier score: lower is better. \"vs app\" is the change in Brier against what the app shows today, with a 95% interval bootstrapped over stocks. A candidate is adopted only if it beats the app in every test year, the whole interval is below zero and it cuts the Brier score by at least 1%.\n\n";
for (const n of HORIZONS) {
  const H = res.horizons[n]; if (!H || !H.methods.app) continue;
  md += `## ${n} session${n > 1 ? "s" : ""}\n\n| Method | Cases | Avg predicted | Happened | Brier | ${testYears.map(Y => "Brier " + Y).join(" | ")} | vs app (95% CI) | Adopt |\n|---|---|---|---|---|${testYears.map(() => "---|").join("")}---|---|\n`;
  for (const v of Object.values(H.methods))
    md += `| ${v.label} | ${v.n.toLocaleString("en-US")} | ${pct(v.avgPred)} | ${pct(v.happened)} | ${f4(v.brier)} | ${testYears.map(Y => (v.byYear[Y] ? f4(v.byYear[Y].brier) : "—")).join(" | ")} | ${v === H.methods.app ? "—" : `${f4(v.diffVsApp)} (${f4(v.ci95[0])} to ${f4(v.ci95[1])})`} | ${v === H.methods.app ? "—" : v.adopt ? "**yes**" : "no"} |\n`;
  md += `\nCalibration of the app today:\n\n| Shown | Cases | Avg shown | Happened |\n|---|---|---|---|\n`;
  for (const b of H.methods.app.calibration) md += `| ${b.range} | ${b.n.toLocaleString("en-US")} | ${pct(b.predicted)} | ${pct(b.happened)} |\n`;
  md += `\nApp by daily trend and level direction (trend = price and 20-session average vs 50-session average, as in the app):\n\n| Trend | Level | Cases | Avg shown | Happened | Gap | Brier |\n|---|---|---|---|---|---|---|\n`;
  const appRows = scored.filter(r => r.k === "app" && r.n === n);
  for (const reg of ["up", "flat", "down"]) for (const up of [1, 0]) {
    const d = appRows.filter(r => r.reg === reg && r.up === up); if (!d.length) continue;
    const ap = agg(d, r => r.p), hy = agg(d, r => r.y);
    md += `| ${reg} | ${up ? "above" : "below"} | ${d.length.toLocaleString("en-US")} | ${pct(ap)} | ${pct(hy)} | ${((hy - ap) * 100).toFixed(1)} pts | ${f4(agg(d, r => brier(r.p, r.y)))} |\n`;
  }
  md += "\n";
}
md += "## Caveats\n\n- The universe was chosen in Nov 2026 from stocks that are liquid and under 2 AUD today (selection bias: stocks that went to zero or were delisted are missing).\n- Levels, outcomes and returns use Yahoo daily bars; intraday order of high and low is unknown.\n- Predictions on the same day across stocks are correlated, so the real amount of independent evidence is smaller than the case counts suggest.\n";
if (errors.length) md += `\nData errors: ${errors.join("; ")}\n`;
fs.writeFileSync(path.join(out, "results.md"), md);
console.log(md);
