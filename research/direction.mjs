// Direction panel: will the close in h sessions be above today's close? Prospective only.
// node research/direction.mjs <storeDir> <universeFile> [<universeFile> ...]
// For every symbol of the given universes, at each new completed session it freezes, per horizon:
//   - base:  P(up) = share of all past h-session windows that closed higher (ChatGPT's BASE-EMP-v1 recipe);
//   - trend: the same share, but only over past windows that started in the same trend state as today
//            (state from the 21-session return and the close vs the 50-session average), shrunk towards base.
// Rows are scored when the window closes. Nothing is fitted on outcomes that were unknown at the origin, and
// every score is compared with a coin flip (p = 0.5, Brier 0.25). Writes <store>/train/direction.csv,
// <store>/train/direction.md and <store>/train/current.md (live forecasts for the watch list (BOE, CXL, MI6, CXO, OBM) with their track record).
import fs from "node:fs";
import path from "node:path";
import { fetchBars, brier, pct } from "./lib.mjs";

export const DIRECTION_VERSION = "dir-v1";
const store = process.argv[2] || ".";
const files = process.argv.slice(3);
const api = process.env.RADAR5_API || "https://radar5.demingogarciaamanda.workers.dev/api";
const out = path.join(store, "train"); fs.mkdirSync(out, { recursive: true });
const H = [5, 21, 63], PRIOR = 30, MIN_PAST = 250, WATCH = ["BOE.AX", "CXL.AX", "MI6.AX", "CXO.AX", "OBM.AX"];
const COLS = ["origin_date", "symbol", "set", "horizon", "close", "state", "n_base", "p_base", "n_state", "p_trend", "version", "maturity_date", "close_maturity", "y"];
const file = path.join(out, "direction.csv");
const readCsv = f => { if (!fs.existsSync(f)) return []; const [h, ...l] = fs.readFileSync(f, "utf8").trim().split("\n"); const c = h.split(","); return l.filter(Boolean).map(x => Object.fromEntries(x.split(",").map((v, i) => [c[i], v]))); };
const rows = readCsv(file);
const r6 = x => (Number.isFinite(x) ? +x.toFixed(6) : "");
const f4 = x => (Number.isFinite(x) ? x.toFixed(4) : "—");
const mean = (a, f) => a.reduce((s, r) => s + f(r), 0) / a.length;

function states(c) { // trend state at every index: up, down or mixed
  const s = Array(c.length).fill(null); let sum = 0;
  for (let i = 0; i < c.length; i++) {
    sum += c[i]; if (i >= 50) sum -= c[i - 50];
    if (i < 50) continue;
    const r21 = c[i] / c[i - 21] - 1, above = c[i] > sum / 50;
    s[i] = r21 > 0 && above ? "up" : r21 < 0 && !above ? "down" : "mixed";
  }
  return s;
}

const errors = [];
for (const f of files) {
  const uni = JSON.parse(fs.readFileSync(f, "utf8"));
  const set = uni.set || (f.includes("uranium") ? "uranium" : f.includes("watch") ? "watch" : "core");
  const tz = uni.tz || "Australia/Sydney", closeHour = uni.closeHour ?? 17;
  const parts = new Intl.DateTimeFormat("en-CA", { timeZone: tz, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", hourCycle: "h23" }).formatToParts(new Date());
  const p = t => parts.find(x => x.type === t).value, todayLocal = `${p("year")}-${p("month")}-${p("day")}`, hourLocal = +p("hour");
  for (const sym of uni.symbols) {
    let bars;
    try { bars = await fetchBars(sym, "5y", api); }
    catch (e) { const c5 = path.join(store, "backtest", "bars", sym + ".json"); if (fs.existsSync(c5)) bars = JSON.parse(fs.readFileSync(c5, "utf8")); else { errors.push(e.message); continue; } }
    if (bars.length && bars[bars.length - 1].date === todayLocal && hourLocal < closeHour) bars = bars.slice(0, -1);
    const idx = new Map(bars.map((b, i) => [b.date, i])), c = bars.map(b => b.close);
    // 1) score matured rows
    for (const r of rows) {
      if (r.symbol !== sym || r.y !== "") continue;
      const i = idx.get(r.origin_date); if (i == null || i + +r.horizon >= bars.length) continue;
      Object.assign(r, { maturity_date: bars[i + +r.horizon].date, close_maturity: r6(c[i + +r.horizon]), y: c[i + +r.horizon] > +r.close ? 1 : 0 });
    }
    // 2) freeze today's forecasts
    const i = bars.length - 1; if (i < MIN_PAST) continue;
    if (rows.some(r => r.symbol === sym && r.origin_date === bars[i].date)) continue;
    const st = states(c);
    for (const h of H) {
      let n = 0, k = 0, ns = 0, ks = 0;
      for (let j = 0; j + h <= i; j++) { const up = c[j + h] > c[j] ? 1 : 0; n++; k += up; if (st[j] && st[j] === st[i]) { ns++; ks += up; } }
      const pBase = (k + 1) / (n + 2), pTrend = (ks + PRIOR * pBase) / (ns + PRIOR);
      rows.push({ origin_date: bars[i].date, symbol: sym, set, horizon: h, close: r6(c[i]), state: st[i] || "", n_base: n, p_base: r6(pBase), n_state: ns, p_trend: r6(pTrend),
        version: DIRECTION_VERSION, maturity_date: "", close_maturity: "", y: "" });
    }
    await new Promise(res => setTimeout(res, 250));
  }
}
rows.sort((a, b) => (a.origin_date + a.symbol + String(a.horizon).padStart(3, "0") < b.origin_date + b.symbol + String(b.horizon).padStart(3, "0") ? -1 : 1));
fs.writeFileSync(file, COLS.join(",") + "\n" + rows.map(r => COLS.map(k => r[k] ?? "").join(",")).join("\n") + "\n");

// ---------- scores ----------
const done = rows.filter(r => r.y !== "").map(r => ({ ...r, y: +r.y, pb: +r.p_base, pt: +r.p_trend }));
let rng = 7; const rand = () => (rng = (rng * 1664525 + 1013904223) % 4294967296) / 4294967296;
function score(d) { // Brier of base, trend, coin; hit rate of trend; 95% CI of (trend - coin) bootstrapped over origin dates
  if (!d.length) return null;
  const byDate = {}; for (const r of d) (byDate[r.origin_date] ||= []).push(r);
  const dates = Object.values(byDate), boot = [];
  for (let b = 0; b < 500; b++) { let s = 0, m = 0; for (let j = 0; j < dates.length; j++) { const g = dates[Math.floor(rand() * dates.length)]; for (const r of g) { s += brier(r.pt, r.y) - 0.25; m++; } } boot.push(s / m); }
  boot.sort((a, b) => a - b);
  return { n: d.length, dates: dates.length, up: mean(d, r => r.y), base: mean(d, r => brier(r.pb, r.y)), trend: mean(d, r => brier(r.pt, r.y)),
    hit: mean(d, r => +((r.pt > 0.5) === (r.y === 1))), lo: boot[12], hi: boot[487] };
}
const verdict = s => !s ? "—" : s.dates < 20 ? "too early" : s.hi < 0 ? "**beats the coin**" : s.lo > 0 ? "worse than the coin" : "not yet distinguishable";
let md = `# Direction panel (${DIRECTION_VERSION})\n\nUpdated ${new Date().toISOString().slice(0, 16).replace("T", " ")} UTC. ${rows.length} forecasts frozen, ${done.length} scored. Event: close after h sessions above the origin close. Brier: lower is better; a coin flip scores 0.25. "Beats the coin" needs at least 20 origin dates and a 95% interval (bootstrapped over dates) entirely below the coin.\n\n`;
md += "| Group | Horizon | Scored | Dates | Went up | Brier base | Brier trend | Coin | Hit rate (trend) | Verdict |\n|---|---|---|---|---|---|---|---|---|---|\n";
const groups = [...WATCH.map(s => [s, r => r.symbol === s]), ...[...new Set(done.map(r => r.set))].sort().map(s => [`all ${s}`, r => r.set === s]), ["all", () => true]];
const table = {};
for (const [g, f] of groups) for (const h of H) {
  const s = score(done.filter(r => f(r) && +r.horizon === h)); table[g + "|" + h] = s;
  md += s ? `| ${g} | ${h} | ${s.n} | ${s.dates} | ${pct(s.up)} | ${f4(s.base)} | ${f4(s.trend)} | 0.2500 | ${pct(s.hit)} | ${verdict(s)} |\n` : `| ${g} | ${h} | 0 | 0 | — | — | — | 0.2500 | — | — |\n`;
}
if (errors.length) md += `\n## Errors in the last run\n\n${errors.map(e => "- " + e).join("\n")}\n`;
fs.writeFileSync(path.join(out, "direction.md"), md);

// ---------- live forecasts for the watch list ----------
const reg = readCsv(path.join(out, "register52.csv"));
let cur = `# Live forecasts: BOE, CXL, MI6, CXO, OBM\n\nUpdated ${new Date().toISOString().slice(0, 16).replace("T", " ")} UTC. Experimental, not trading advice. P(up) = probability that the close after h sessions is above the last close.\n\n`;
cur += "| Symbol | Origin | Close | Trend state | Horizon | P(up) base | P(up) trend | P10 | P50 | P90 | Track record (trend vs coin) |\n|---|---|---|---|---|---|---|---|---|---|---|\n";
for (const sym of WATCH) {
  const last = rows.filter(r => r.symbol === sym).map(r => r.origin_date).sort().pop(); if (!last) continue;
  for (const r of rows.filter(x => x.symbol === sym && x.origin_date === last)) {
    const band = reg.filter(x => x.symbol === sym && +x.horizon === +r.horizon).sort((a, b) => (a.origin_date < b.origin_date ? -1 : 1)).pop();
    const s = table[sym + "|" + r.horizon];
    cur += `| ${sym} | ${last} | ${r.close} | ${r.state} | ${r.horizon} | ${pct(+r.p_base)} | ${pct(+r.p_trend)} | ${band ? (+band.p10).toFixed(3) : "—"} | ${band ? (+band.p50).toFixed(3) : "—"} | ${band ? (+band.p90).toFixed(3) : "—"} | ${s ? `${f4(s.trend)} vs 0.25, ${s.n} scored, ${verdict(s)}` : "no matured forecasts yet"} |\n`;
  }
}
cur += "\nP10-P90 come from register 52 (ChatGPT's BASE-EMP-v1, BOE and CXL only); its own Brier, coverage and interval score are in summary.md. Full panel: direction.md.\n";
fs.writeFileSync(path.join(out, "current.md"), cur);
console.log(md); console.log(cur);
