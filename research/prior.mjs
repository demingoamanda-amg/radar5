// Starting point for the daily challengers (research/train.mjs), built from the 5-year backtest.
// node research/prior.mjs <outFile> <barsDir>
// Rebuilds every past prediction of the frozen study universe from the cached daily bars (same maths as the
// app and as backtest.mjs), then stores per horizon: the Brier sums of the blend weight grid and the fitted
// logistic weights. train.mjs adds the forward-log rows on top, so the challengers start from ~5 years of
// examples instead of a few weeks. The prior is training data only; it is never scored as a forward result.
import fs from "node:fs";
import path from "node:path";
import { analyse, touched, HORIZONS, WINDOW, brier, clip } from "./lib.mjs";

const outFile = process.argv[2] || "train/prior.json";
const barsDir = process.argv[3] || "backtest/bars";
const here = path.dirname(new URL(import.meta.url).pathname);
const { symbols } = JSON.parse(fs.readFileSync(path.join(here, "universe.json"), "utf8"));
const MIN_HISTORY = 250;

const rows = []; let lastEnd = "";
for (const sym of symbols) {
  const f = path.join(barsDir, sym + ".json"); if (!fs.existsSync(f)) continue;
  const bars = JSON.parse(fs.readFileSync(f, "utf8"));
  for (let t = MIN_HISTORY - 1; t < bars.length - 1; t++) {
    const a = analyse(bars.slice(Math.max(0, t + 1 - WINDOW), t + 1)); if (!a) continue;
    for (const lv of a.levels) for (const n of HORIZONS) {
      const y = touched(bars, t, lv.L, lv.up, n); if (y == null) continue;
      const m = lv["m" + n], e = lv["e" + n] ?? m;
      rows.push({ n, y, e, m, up: lv.up ? 1 : 0, regime: a.reg });
      if (bars[t + n].date > lastEnd) lastEnd = bars[t + n].date;
    }
  }
}

// same features and fit as train.mjs
const logit = p => Math.log(clip(p) / (1 - clip(p)));
const feats = r => [1, logit(r.e), logit(r.m), r.up, r.regime === "up" ? 1 : 0, r.regime === "down" ? 1 : 0];
function solve(A, b) {
  const n = b.length, M = A.map((r, i) => [...r, b[i]]);
  for (let i = 0; i < n; i++) {
    let p = i; for (let k = i + 1; k < n; k++) if (Math.abs(M[k][i]) > Math.abs(M[p][i])) p = k;
    [M[i], M[p]] = [M[p], M[i]];
    for (let k = i + 1; k < n; k++) { const f = M[k][i] / M[i][i]; for (let j = i; j <= n; j++) M[k][j] -= f * M[i][j]; }
  }
  const x = Array(n).fill(0); for (let i = n - 1; i >= 0; i--) { let s = M[i][n]; for (let j = i + 1; j < n; j++) s -= M[i][j] * x[j]; x[i] = s / M[i][i]; }
  return x;
}
function fitLogit(train) {
  const X = train.map(feats), k = X[0].length; let w = [0, 1, 0, 0, 0, 0];
  for (let it = 0; it < 30; it++) {
    const H = Array.from({ length: k }, () => Array(k).fill(0)), g = Array(k).fill(0);
    for (let i = 0; i < X.length; i++) {
      const x = X[i]; let z = 0; for (let j = 0; j < k; j++) z += w[j] * x[j];
      const p = 1 / (1 + Math.exp(-z)), d = p * (1 - p), r = train[i].y - p;
      for (let j = 0; j < k; j++) { g[j] += r * x[j]; for (let l = j; l < k; l++) H[j][l] += d * x[j] * x[l]; }
    }
    for (let j = 0; j < k; j++) { H[j][j] += 1e-6; for (let l = 0; l < j; l++) H[j][l] = H[l][j]; }
    const step = solve(H, g); if (!step.every(Number.isFinite)) break;
    w = w.map((v, j) => v + step[j]);
    if (Math.max(...step.map(Math.abs)) < 1e-7) break;
  }
  return w;
}

const prior = { generated: new Date().toISOString(), lastOutcome: lastEnd, symbols: symbols.length, horizons: {} };
for (const n of HORIZONS) {
  const d = rows.filter(r => r.n === n); if (!d.length) continue;
  const blendSums = Array.from({ length: 21 }, (_, k) => d.reduce((s, r) => s + brier((k / 20) * r.e + (1 - k / 20) * r.m, r.y), 0));
  prior.horizons[n] = { rows: d.length, base: d.reduce((s, r) => s + r.y, 0) / d.length, blendSums, logit: fitLogit(d) };
}
fs.mkdirSync(path.dirname(outFile), { recursive: true });
fs.writeFileSync(outFile, JSON.stringify(prior, null, 1));
console.log(`prior: ${rows.length} rows up to ${lastEnd}`, Object.fromEntries(Object.entries(prior.horizons).map(([n, h]) => [n, { rows: h.rows, blend: h.blendSums.indexOf(Math.min(...h.blendSums)) / 20 }])));
