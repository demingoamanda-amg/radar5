// Daily training of challenger models on the forward log, and the BOE/CXL prospective register (ChatGPT doc 52).
// Run after research/daily.mjs: node research/train.mjs <storeDir>
// Reads <store>/log/predictions.csv, writes <store>/train/ (candidates.csv, history.csv, register52.csv, summary.md).
//
// What it does every trading day:
// 1. Refits two challengers on every forward-log prediction already resolved (the training set grows each day):
//    - blend: weight between the shown historical frequency and the volatility model, per horizon;
//    - logit: logistic recalibration on both probabilities plus level direction and trend (ridge-penalised).
// 2. Freezes the challengers' probabilities for today's new, unresolved predictions (candidates.csv). They are
//    scored only once the window closes, so every score is prospective (no outcome was known when it was written).
// 3. Appends the cumulative prospective scores (Brier, log loss) of app, volatility model, base rate and both
//    challengers to history.csv, so the improvement (or not) can be followed day by day.
// 4. Register 52 (BASE-EMP-v1, BOE and CXL): logs a new origin each session (P(close up), P10/P50/P90 at
//    5/21/63/126 sessions from empirical log returns) and scores matured rows with Brier, log loss, P10-P90
//    coverage and log interval score (doc 51), against the neutral 0.5.
//
// It never changes the app, MODEL_VERSION or the adoption rule (frozen 30 Nov 2026). A challenger only becomes
// "eligible" here; adopting it is a separate decision, per the README.
import fs from "node:fs";
import path from "node:path";
import { fetchBars, HORIZONS, brier, logloss, clip, pct } from "./lib.mjs";

export const TRAIN_VERSION = "train-v2"; // v2: challengers start from the 5-year backtest prior
const store = process.argv[2] || ".";
const api = process.env.RADAR5_API || "https://radar5.demingogarciaamanda.workers.dev/api";
const logFile = path.join(store, "log", "predictions.csv");
const out = path.join(store, "train");
fs.mkdirSync(out, { recursive: true });
const MIN_TRAIN = 150; // resolved rows per horizon before a challenger differs from the app
const MIN_ELIGIBLE = { sessions: 20, rows: 2000 }; // prospective evidence needed before calling a challenger eligible
const today = new Date().toISOString().slice(0, 10);

// ---------- csv helpers ----------
const readCsv = f => {
  if (!fs.existsSync(f)) return [];
  const [head, ...lines] = fs.readFileSync(f, "utf8").trim().split("\n");
  const cols = head.split(",");
  return lines.filter(Boolean).map(l => Object.fromEntries(l.split(",").map((v, i) => [cols[i], v])));
};
const writeCsv = (f, cols, rows) => fs.writeFileSync(f, cols.join(",") + "\n" + rows.map(r => cols.map(k => r[k] ?? "").join(",")).join("\n") + (rows.length ? "\n" : ""));
const r6 = x => (Number.isFinite(x) ? +x.toFixed(6) : "");
const f4 = x => (Number.isFinite(x) ? x.toFixed(4) : "—");
const mean = (a, f) => (a.length ? a.reduce((s, r) => s + f(r), 0) / a.length : NaN);

// ---------- 1-3. challengers on the forward log ----------
// Every log is used for training (more examples, faster learning); scores are kept per set so the
// frozen study universe ("core") is never mixed with the uranium extension.
const LOGS = [["core", logFile], ...fs.readdirSync(store).filter(d => d.startsWith("log-") && fs.existsSync(path.join(store, d, "predictions.csv")))
  .map(d => [d.includes("uranium") ? "uranium" : d.slice(4), path.join(store, d, "predictions.csv")])];
const SETS = [...new Set(LOGS.map(l => l[0]))];
const log = LOGS.flatMap(([set, f]) => readCsv(f).map(r => ({ ...r, set }))).map(r => ({ ...r, key: `${r.date}|${r.symbol}|${r.level_name}|${r.horizon}`, n: +r.horizon,
  e: r.p_emp === "" ? +r.p_model : +r.p_emp, m: +r.p_model, up: r.dir === "up" ? 1 : 0, y: r.outcome === "" ? null : +r.outcome }));
const resolved = log.filter(r => r.y != null);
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
function fitLogit(train, ridge, w0 = [0, 1, 0, 0, 0, 0]) { // starts at w0 ("app as is", or the backtest prior); ridge pulls back towards it
  if (!train.length) return w0.slice();
  const X = train.map(feats), k = X[0].length; let w = w0.slice();
  for (let it = 0; it < 30; it++) {
    const H = Array.from({ length: k }, () => Array(k).fill(0)), g = Array(k).fill(0);
    for (let i = 0; i < X.length; i++) {
      const x = X[i]; let z = 0; for (let j = 0; j < k; j++) z += w[j] * x[j];
      const p = 1 / (1 + Math.exp(-z)), d = p * (1 - p), r = train[i].y - p;
      for (let j = 0; j < k; j++) { g[j] += r * x[j]; for (let l = j; l < k; l++) H[j][l] += d * x[j] * x[l]; }
    }
    for (let j = 0; j < k; j++) { g[j] -= ridge * (w[j] - w0[j]); H[j][j] += ridge; for (let l = 0; l < j; l++) H[j][l] = H[l][j]; }
    const step = solve(H, g); if (!step.every(Number.isFinite)) return w0;
    w = w.map((v, j) => v + step[j]);
    if (Math.max(...step.map(Math.abs)) < 1e-7) break;
  }
  return w;
}
const predLogit = (w, r) => { const x = feats(r); let z = 0; for (let j = 0; j < x.length; j++) z += w[j] * x[j]; return 1 / (1 + Math.exp(-z)); };
function fitBlend(train, sums0) { let best = [Infinity, 1]; for (let k = 0; k <= 20; k++) { const w = k / 20; const s = (sums0 ? sums0[k] : 0) + train.reduce((t, r) => t + brier(w * r.e + (1 - w) * r.m, r.y), 0); if (s < best[0]) best = [s, w]; } return best[1]; }

// Backtest prior (research/prior.mjs): 5 years of rebuilt predictions of the study universe, used as a starting
// point so the challengers learn from far more examples. Used only for log dates after its last known outcome.
const priorFile = path.join(out, "prior.json");
const PRIOR = fs.existsSync(priorFile) ? JSON.parse(fs.readFileSync(priorFile, "utf8")) : null;
const PRIOR_RIDGE = 200; // how strongly the forward data is pulled towards the prior's logistic weights

// Each log date is trained only on rows resolved strictly before that date, so frozen probabilities never see their own outcome.
const candFile = path.join(out, "candidates.csv");
const CAND_COLS = ["key", "date", "symbol", "level_name", "horizon", "p_blend", "p_logit", "base_rate", "blend_weight", "n_train", "prior_rows", "fit_on", "train_version"];
const cands = readCsv(candFile);
const haveCand = new Set(cands.map(c => c.key));
const fits = {};
const newDates = [...new Set(log.filter(r => !haveCand.has(r.key)).map(r => r.date))].sort();
for (const d of newDates) for (const n of HORIZONS) {
  const train = resolved.filter(r => r.n === n && r.resolved_on < d);
  const P = PRIOR && PRIOR.lastOutcome < d && PRIOR.horizons[n];
  let fit = { blend: 1, logit: null, base: NaN, nTrain: train.length, priorRows: P ? P.rows : 0 };
  if (P) {
    fit.base = (P.base * P.rows + train.reduce((s, r) => s + r.y, 0)) / (P.rows + train.length);
    fit.blend = fitBlend(train, P.blendSums); fit.logit = fitLogit(train, PRIOR_RIDGE, P.logit);
  } else {
    if (train.length) fit.base = mean(train, r => r.y);
    if (train.length >= MIN_TRAIN) { fit.blend = fitBlend(train); fit.logit = fitLogit(train, Math.max(5, 2000 / train.length * 5)); }
  }
  fits[`${d}|${n}`] = fit;
  for (const r of log.filter(x => x.date === d && x.n === n && !haveCand.has(x.key))) {
    cands.push({ key: r.key, date: r.date, symbol: r.symbol, level_name: r.level_name, horizon: n,
      p_blend: r6(fit.blend * r.e + (1 - fit.blend) * r.m), p_logit: r6(fit.logit ? predLogit(fit.logit, r) : r.e),
      base_rate: r6(fit.base), blend_weight: fit.blend, n_train: fit.nTrain, prior_rows: fit.priorRows, fit_on: today, train_version: TRAIN_VERSION });
    haveCand.add(r.key);
  }
}
cands.sort((a, b) => (a.key < b.key ? -1 : 1));
writeCsv(candFile, CAND_COLS, cands);

// prospective scores: only rows whose challenger probability was frozen before the outcome was known
const candBy = new Map(cands.map(c => [c.key, c]));
const scored = resolved.map(r => ({ r, c: candBy.get(r.key) })).filter(({ r, c }) => c && c.fit_on < r.resolved_on)
  .map(({ r, c }) => ({ set: r.set, n: r.n, date: r.date, y: r.y, app: r.e, model: r.m, blend: +c.p_blend, logit: +c.p_logit, base: c.base_rate === "" ? 0.5 : +c.base_rate }));
const METHODS = { app: "App (shown historical frequency)", model: "Volatility model", base: "Base rate (training average)", blend: "Challenger: blend", logit: "Challenger: logistic recalibration" };
const histFile = path.join(out, "history.csv");
const HIST_COLS = ["run_date", "set", "horizon", "scored", "sessions", ...Object.keys(METHODS).map(k => "brier_" + k), ...Object.keys(METHODS).map(k => "logloss_" + k)];
const history = readCsv(histFile).map(h => ({ ...h, set: h.set || "core" })).filter(h => h.run_date !== today);
const latest = {};
for (const set of SETS) for (const n of HORIZONS) {
  const d = scored.filter(s => s.set === set && s.n === n);
  const row = { run_date: today, set, horizon: n, scored: d.length, sessions: new Set(d.map(s => s.date)).size };
  for (const k of Object.keys(METHODS)) { row["brier_" + k] = r6(mean(d, s => brier(s[k], s.y))); row["logloss_" + k] = r6(mean(d, s => logloss(s[k], s.y))); }
  history.push(row); latest[set + "|" + n] = row;
}
writeCsv(histFile, HIST_COLS, history);

// ---------- 4. register 52: BASE-EMP-v1 for BOE and CXL ----------
const REG_ASSETS = ["BOE.AX", "CXL.AX"], REG_H = [5, 21, 63, 126];
const REG_COLS = ["origin_date", "symbol", "origin_close", "horizon", "n", "p_up", "p10", "p50", "p90", "source", "maturity_date", "close_maturity", "y", "brier", "logloss", "covered", "interval_score_log"];
const regFile = path.join(out, "register52.csv");
let reg = readCsv(regFile);
if (!reg.length) { // frozen by ChatGPT on 30/11/2026 18:43 Brisbane (doc 52). Values copied as published; never recomputed.
  const frozen = [["BOE.AX", 1.40, 5, 1257, .4940428912, 1.24962963, 1.40, 1.57433962], ["BOE.AX", 1.40, 21, 1241, .4690265487, 1.12777778, 1.38838174, 1.75384615],
    ["BOE.AX", 1.40, 63, 1199, .5070774355, .98458574, 1.41129032, 1.91786834], ["BOE.AX", 1.40, 126, 1136, .4639718805, .79445471, 1.3552, 2.09671362],
    ["CXL.AX", .205, 5, 1257, .4193804607, .17715395, .20196296, .23013410], ["CXL.AX", .205, 21, 1241, .3660498793, .14686567, .19133333, .26024823],
    ["CXL.AX", .205, 63, 1199, .2855953372, .11024169, .16917476, .27356655], ["CXL.AX", .205, 126, 1136, .2003514938, .07439516, .146, .28121795]];
  reg = frozen.map(([symbol, c, h, n, p, a, b, z]) => ({ origin_date: "2026-11-30", symbol, origin_close: c, horizon: h, n, p_up: p, p10: a, p50: b, p90: z, source: "ChatGPT doc 52 (frozen)" }));
}
const q = (z, p) => z[Math.min(z.length - 1, Math.floor(p * z.length))];
const nowSyd = new Intl.DateTimeFormat("en-CA", { timeZone: "Australia/Sydney", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", hourCycle: "h23" }).formatToParts(new Date());
const part = t => nowSyd.find(p => p.type === t).value;
const todaySyd = `${part("year")}-${part("month")}-${part("day")}`, hourSyd = +part("hour");
const regErrors = [];
for (const sym of REG_ASSETS) {
  let bars;
  try { bars = await fetchBars(sym, "5y", api); }
  catch (e) { const f = path.join(store, "backtest", "bars", sym + ".json"); if (fs.existsSync(f)) bars = JSON.parse(fs.readFileSync(f, "utf8")); else { regErrors.push(e.message); continue; } }
  if (bars.length && bars[bars.length - 1].date === todaySyd && hourSyd < 17) bars = bars.slice(0, -1); // never use a partial session
  const idx = new Map(bars.map((b, i) => [b.date, i]));
  // score matured rows
  for (const r of reg) {
    if (r.symbol !== sym || r.y !== undefined && r.y !== "") continue;
    const i = idx.get(r.origin_date); if (i == null || i + +r.horizon >= bars.length) continue;
    const cT = bars[i + +r.horizon].close, c0 = +r.origin_close, p = +r.p_up, y = cT > c0 ? 1 : 0;
    const lr = Math.log(cT / c0), lo = Math.log(+r.p10 / c0), hi = Math.log(+r.p90 / c0);
    Object.assign(r, { maturity_date: bars[i + +r.horizon].date, close_maturity: r6(cT), y, brier: r6(brier(p, y)), logloss: r6(logloss(p, y)),
      covered: +(lr >= lo && lr <= hi), interval_score_log: r6(hi - lo + 10 * Math.max(0, lo - lr, lr - hi)) });
  }
  // new origin for the last completed session (same recipe as doc 52)
  const i = bars.length - 1; if (i < 300) continue;
  if (reg.some(r => r.symbol === sym && r.origin_date === bars[i].date)) continue;
  const c = bars.map(b => b.close);
  for (const h of REG_H) {
    const z = []; for (let j = 0; j + h <= i; j++) z.push(Math.log(c[j + h] / c[j]));
    const pUp = (z.filter(x => x > 0).length + 1) / (z.length + 2); z.sort((a, b) => a - b);
    reg.push({ origin_date: bars[i].date, symbol: sym, origin_close: r6(c[i]), horizon: h, n: z.length, p_up: r6(pUp),
      p10: r6(c[i] * Math.exp(q(z, 0.1))), p50: r6(c[i] * Math.exp(q(z, 0.5))), p90: r6(c[i] * Math.exp(q(z, 0.9))), source: TRAIN_VERSION });
  }
  await new Promise(res => setTimeout(res, 300));
}
reg.sort((a, b) => (a.origin_date + a.symbol + String(a.horizon).padStart(3, "0") < b.origin_date + b.symbol + String(b.horizon).padStart(3, "0") ? -1 : 1));
writeCsv(regFile, REG_COLS, reg);

// ---------- summary ----------
let md = `# Radar5 daily training (${TRAIN_VERSION})\n\nUpdated ${new Date().toISOString().slice(0, 16).replace("T", " ")} UTC. Forward log: ${log.length} predictions, ${resolved.length} resolved; ${scored.length} scored prospectively against the challengers.\n\n`;
md += "Challengers are refitted every trading day on all resolved forward-log rows and frozen before outcomes are known. Brier: lower is better. The app, `MODEL_VERSION` and the adoption rule are not changed by this job.\n\n";
md += `Sets: ${SETS.map(x => `${x} (${log.filter(r => r.set === x).length} predictions)`).join(", ")}. Core is the frozen study universe; only core counts for eligibility.\n\n`;
const eligible = [];
for (const set of SETS) {
md += `## Prospective Brier, cumulative, ${set}\n\n| Horizon | Scored | Sessions | ${Object.values(METHODS).join(" | ")} | Best |\n|---|---|---|${Object.keys(METHODS).map(() => "---|").join("")}---|\n`;
for (const n of HORIZONS) {
  const L = latest[set + "|" + n]; if (!L.scored) { md += `| ${n} | 0 | 0 | ${Object.keys(METHODS).map(() => "—").join(" | ")} | — |\n`; continue; }
  const best = Object.keys(METHODS).sort((a, b) => L["brier_" + a] - L["brier_" + b])[0];
  md += `| ${n} | ${L.scored} | ${L.sessions} | ${Object.keys(METHODS).map(k => f4(+L["brier_" + k])).join(" | ")} | ${METHODS[best]} |\n`;
  if (set === "core") for (const k of ["blend", "logit"]) if (L.sessions >= MIN_ELIGIBLE.sessions && L.scored >= MIN_ELIGIBLE.rows && +L["brier_" + k] <= 0.99 * +L.brier_app) eligible.push(`${METHODS[k]} at ${n} session${n > 1 ? "s" : ""}`);
}
md += "\n";
}
md += `Eligible for review (at least ${MIN_ELIGIBLE.sessions} sessions and ${MIN_ELIGIBLE.rows} scored rows, and at least 1% better Brier than the app): ${eligible.length ? eligible.join("; ") : "none yet"}.\n`;
md += "\n## Trend, core (last 10 runs, Brier app → best challenger)\n\n| Run | " + HORIZONS.map(n => `${n} session${n > 1 ? "s" : ""}`).join(" | ") + " |\n|---|" + HORIZONS.map(() => "---|").join("") + "\n";
for (const d of [...new Set(history.map(h => h.run_date))].slice(-10)) {
  md += `| ${d} | ` + HORIZONS.map(n => { const h = history.find(x => x.run_date === d && x.set === "core" && +x.horizon === n); if (!h || !+h.scored) return "—"; const b = Math.min(+h.brier_blend, +h.brier_logit); return `${f4(+h.brier_app)} → ${f4(b)} (${h.scored})`; }).join(" | ") + " |\n";
}
const fitNow = Object.entries(fits).filter(([k]) => k.startsWith(newDates[newDates.length - 1] + "|"));
if (fitNow.length) md += `\nLatest fit (${newDates[newDates.length - 1]}): ` + fitNow.map(([k, f]) => `${k.split("|")[1]}s: ${f.nTrain} forward rows + ${f.priorRows} backtest rows, blend weight on historical ${f.blend}`).join("; ") + ".\n";
md += "\n## Register 52 (BASE-EMP-v1, BOE and CXL, ChatGPT spec)\n\nEvent: close at maturity strictly above the origin close. Neutral Brier 0.25. Interval score on log returns, P10-P90 (lower is better).\n\n";
const done = reg.filter(r => r.y !== undefined && r.y !== "");
md += "| Symbol | Horizon | Matured | Brier | vs 0.5 | Log loss | P10-P90 coverage | Interval score |\n|---|---|---|---|---|---|---|---|\n";
for (const sym of REG_ASSETS) for (const h of REG_H) {
  const d = done.filter(r => r.symbol === sym && +r.horizon === h); if (!d.length) { md += `| ${sym} | ${h} | 0 | — | — | — | — | — |\n`; continue; }
  const b = mean(d, r => +r.brier);
  md += `| ${sym} | ${h} | ${d.length} | ${f4(b)} | ${b < 0.25 ? "better" : "worse"} | ${f4(mean(d, r => +r.logloss))} | ${pct(mean(d, r => +r.covered))} | ${f4(mean(d, r => +r.interval_score_log))} |\n`;
}
const pending = reg.filter(r => r.y === undefined || r.y === "");
md += `\n${pending.length} register rows still open. Overlapping windows: matured rows are not independent.\n`;
if (regErrors.length) md += `\n## Errors in the last run\n\n${regErrors.map(e => "- " + e).join("\n")}\n`;
fs.writeFileSync(path.join(out, "summary.md"), md);
console.log(md);
