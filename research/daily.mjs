// Daily forward log: what the app predicts today for the fixed universe, and later what happened.
// Run after the market close: node research/daily.mjs <logDir> [universeFile]
// universeFile defaults to research/universe.json (the frozen study universe). It may set "tz" and "closeHour"
// (defaults Australia/Sydney and 17) so that a partial session is never logged.
// Env RADAR5_API: data server (defaults to the deployed Worker). Writes <logDir>/predictions.csv and <logDir>/summary.md.
import fs from "node:fs";
import path from "node:path";
import { analyse, touched, fetchBars, HORIZONS, WINDOW, MODEL_VERSION, brier, calibration, pct } from "./lib.mjs";

const dir = process.argv[2] || "log";
const api = process.env.RADAR5_API || "https://radar5.demingogarciaamanda.workers.dev/api";
const here = path.dirname(new URL(import.meta.url).pathname);
const uni = JSON.parse(fs.readFileSync(process.argv[3] || path.join(here, "universe.json"), "utf8"));
const { symbols } = uni, TZ = uni.tz || "Australia/Sydney", CLOSE_HOUR = uni.closeHour ?? 17;
const file = path.join(dir, "predictions.csv");
const COLS = ["date", "symbol", "close", "level_name", "level", "dir", "dist", "horizon", "p_emp", "n_emp", "p_model", "vol", "regime", "model_version", "outcome", "resolved_on"];

const parse = txt => txt.trim().split("\n").slice(1).filter(Boolean).map(line => Object.fromEntries(line.split(",").map((v, i) => [COLS[i], v])));
const rows = fs.existsSync(file) ? parse(fs.readFileSync(file, "utf8")) : [];
const have = new Set(rows.map(r => r.date + "|" + r.symbol));
const nowSyd = new Intl.DateTimeFormat("en-CA", { timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", hourCycle: "h23" }).formatToParts(new Date());
const part = t => nowSyd.find(p => p.type === t).value;
const todayLocal = `${part("year")}-${part("month")}-${part("day")}`, hourLocal = +part("hour");
const r6 = x => (Number.isFinite(x) ? +x.toFixed(6) : "");

let added = 0, resolved = 0; const errors = [];
for (const sym of symbols) {
  let bars;
  try { bars = await fetchBars(sym, "2y", api); } catch (e) { errors.push(e.message); continue; }
  if (bars.length < 70) { errors.push(`${sym}: only ${bars.length} sessions`); continue; }
  const idx = new Map(bars.map((b, i) => [b.date, i]));
  // 1) resolve older predictions whose window has now closed
  for (const r of rows) {
    if (r.symbol !== sym || r.outcome !== "") continue;
    const i = idx.get(r.date); if (i == null) continue;
    const y = touched(bars, i, +r.level, r.dir === "up", +r.horizon);
    if (y != null) { r.outcome = String(y); r.resolved_on = bars[i + +r.horizon].date; resolved++; }
  }
  // 2) today's prediction, from the last completed session (same maths and 2-year window as the app)
  const last = bars[bars.length - 1];
  if (have.has(last.date + "|" + sym)) continue;
  if (last.date === todayLocal && hourLocal < CLOSE_HOUR) continue; // session not closed yet: never log a partial bar
  const a = analyse(bars.slice(-WINDOW)); if (!a) continue;
  for (const lv of a.levels) for (const n of HORIZONS) {
    rows.push({ date: last.date, symbol: sym, close: r6(a.P), level_name: lv.name, level: r6(lv.L), dir: lv.up ? "up" : "down", dist: r6(lv.dist), horizon: n,
      p_emp: r6(lv["e" + n]), n_emp: lv["n" + n], p_model: r6(lv["m" + n]), vol: r6(a.s), regime: a.reg, model_version: MODEL_VERSION, outcome: "", resolved_on: "" });
    added++;
  }
  have.add(last.date + "|" + sym);
  await new Promise(res => setTimeout(res, 300));
}

fs.mkdirSync(dir, { recursive: true });
rows.sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : a.symbol < b.symbol ? -1 : a.symbol > b.symbol ? 1 : 0));
fs.writeFileSync(file, COLS.join(",") + "\n" + rows.map(r => COLS.map(k => r[k] ?? "").join(",")).join("\n") + "\n");

// summary of everything resolved so far
const done = rows.filter(r => r.outcome !== "").map(r => ({ ...r, y: +r.outcome, pe: r.p_emp === "" ? +r.p_model : +r.p_emp, pm: +r.p_model }));
const days = new Set(rows.map(r => r.date)).size;
let md = `# Radar5 forward log\n\nUpdated ${new Date().toISOString().slice(0, 16).replace("T", " ")} UTC. ${days} sessions logged, ${rows.length} predictions, ${done.length} resolved.\n\n`;
md += "Shown probability = historical frequency (what the app displays). Brier score: lower is better; 0.25 is a coin flip at 50%.\n\n";
md += "| Horizon | Resolved | Sessions | Avg shown | Happened | Brier shown | Brier model |\n|---|---|---|---|---|---|---|\n";
for (const n of HORIZONS) {
  const d = done.filter(r => +r.horizon === n); if (!d.length) { md += `| ${n} | 0 | 0 | — | — | — | — |\n`; continue; }
  const m = k => d.reduce((s, r) => s + r[k], 0) / d.length;
  md += `| ${n} | ${d.length} | ${new Set(d.map(r => r.date)).size} | ${pct(m("pe"))} | ${pct(m("y"))} | ${(d.reduce((s, r) => s + brier(r.pe, r.y), 0) / d.length).toFixed(4)} | ${(d.reduce((s, r) => s + brier(r.pm, r.y), 0) / d.length).toFixed(4)} |\n`;
}
for (const n of HORIZONS) {
  const d = done.filter(r => +r.horizon === n); if (d.length < 50) continue;
  md += `\n## Calibration, ${n} session${n > 1 ? "s" : ""}\n\n| Shown | Cases | Avg shown | Happened |\n|---|---|---|---|\n`;
  for (const b of calibration(d, "pe")) md += `| ${b.range} | ${b.n} | ${pct(b.predicted)} | ${pct(b.happened)} |\n`;
}
if (errors.length) md += `\n## Errors in the last run\n\n${errors.map(e => "- " + e).join("\n")}\n`;
fs.writeFileSync(path.join(dir, "summary.md"), md);
console.log(`added ${added}, resolved ${resolved}, errors ${errors.length}`);
if (errors.length) console.log(errors.join("\n"));
if (errors.length === symbols.length) process.exit(1);
