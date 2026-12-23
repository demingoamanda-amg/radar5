// Live paper tracking of "big falls near 6-month lows" (frozen 2026-12-23, see research/study/prereg-caidas.md).
// Research only: no real money, no change to the app, MODEL_VERSION or the adoption rule.
// node research/falls-live.mjs <store> [universeFile]
//
// Signal on session i (data up to that close only): the close fell over the last 10 sessions by at least 4 x ATR14
// (ATR measured on session i-10) and is within 10% of the lowest low of the last 126 sessions; filters: close 0.20-2.00,
// 30-session average volume >= 3 M, monthly volatility (mean (high-low)/low over 21 sessions) >= 4%. One signal per stock
// per 20 sessions. Paper trade: buy at the next open (+1 tick), sell at the close 21 sessions later counting the buy day
// (-1 tick), minus A$6 on A$5,000 (Stake A$3 per side). Control: for each signal, one random eligible stock of the same
// day that is not a signal, same trade. Review at 30 closed signal trades.
import fs from "node:fs";
import path from "node:path";

export const FALLS_VERSION = "falls-v1";
const store = process.argv[2] || "store";
const here = path.dirname(new URL(import.meta.url).pathname);
const uni = JSON.parse(fs.readFileSync(process.argv[3] || path.join(here, "universe-falls.json"), "utf8"));
const WATCH = ["DRO.AX", "BOE.AX", "MI6.AX", "APX.AX", "AMI.AX", "HLS.AX", "OBM.AX", "BTR.AX"];
const HOLD = 21, COOL = 20;
const out = path.join(store, "train");
fs.mkdirSync(out, { recursive: true });
const csvFile = path.join(out, "falls-live.csv");
const COLS = ["signal_date", "symbol", "kind", "close", "drop_atr", "low126", "gap", "entry_date", "entry", "exit_date", "exit", "net", "max_up", "max_down", "version"];
const mean = a => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : NaN);
const tick = p => (p < 0.1 ? 0.001 : 0.005);

function readCsv(f) {
  if (!fs.existsSync(f)) return [];
  const [h, ...ls] = fs.readFileSync(f, "utf8").trim().split("\n");
  const k = h.split(",");
  return ls.filter(Boolean).map(l => Object.fromEntries(l.split(",").map((v, i) => [k[i], v])));
}
const rows = readCsv(csvFile);

async function bars(sym) {
  for (const host of ["https://query1.finance.yahoo.com", "https://query2.finance.yahoo.com"]) {
    try {
      const r = await fetch(`${host}/v8/finance/chart/${encodeURIComponent(sym)}?range=1y&interval=1d`, { headers: { "user-agent": "Mozilla/5.0 (compatible; Radar5-research/1.0)" } });
      if (!r.ok) throw new Error("HTTP " + r.status);
      const x = (await r.json()).chart.result[0], q = x.indicators.quote[0];
      const fmt = new Intl.DateTimeFormat("en-CA", { timeZone: "Australia/Sydney", year: "numeric", month: "2-digit", day: "2-digit" });
      const b = [];
      (x.timestamp || []).forEach((t, i) => {
        const c = q.close[i];
        if (!(c > 0) || !Number.isFinite(q.high[i]) || !Number.isFinite(q.low[i])) return;
        const d = fmt.format(new Date(t * 1000));
        const o = { date: d, open: q.open[i] || c, high: q.high[i], low: q.low[i], close: c, volume: q.volume[i] || 0 };
        if (b.length && b[b.length - 1].date === d) b[b.length - 1] = o; else b.push(o);
      });
      // drop today's bar while the ASX session may still be open
      const now = new Date(), sydDate = fmt.format(now);
      const sydHour = +new Intl.DateTimeFormat("en-GB", { timeZone: "Australia/Sydney", hour: "2-digit", hour12: false }).format(now);
      if (b.length && b[b.length - 1].date === sydDate && sydHour < 17) b.pop();
      return b;
    } catch (e) { /* try next host */ }
  }
  return null;
}

const data = {}, errors = [];
for (const s of uni.symbols) {
  const b = await bars(s);
  if (b && b.length > 160) data[s] = b; else errors.push(s);
  await new Promise(r => setTimeout(r, 150));
}

function state(b, i) {
  const c = b.map(x => x.close), P = c[i];
  const v30 = mean(b.slice(i - 29, i + 1).map(x => x.volume)), mv = mean(b.slice(i - 20, i + 1).map(x => (x.high - x.low) / x.low));
  const eligible = P >= 0.2 && P <= 2 && v30 >= 3e6 && mv >= 0.04;
  const tr = k => Math.max(b[k].high - b[k].low, Math.abs(b[k].high - c[k - 1]), Math.abs(b[k].low - c[k - 1]));
  let atr = 0; for (let k = i - 23; k <= i - 10; k++) atr += tr(k); atr /= 14;
  const low126 = Math.min(...b.slice(i - 125, i + 1).map(x => x.low));
  const drop = atr > 0 ? (c[i - 10] - P) / atr : 0;
  let gap = false; for (let k = i - 9; k <= i; k++) if (b[k].open <= c[k - 1] * 0.92) gap = true;
  return { eligible, signal: eligible && drop >= 4 && P <= low126 * 1.1, drop, low126, gap, P };
}

// 1. new signals on the latest complete session (and any session not yet scanned, up to 5 back)
const scanned = new Set(fs.existsSync(path.join(out, "falls-scanned.txt")) ? fs.readFileSync(path.join(out, "falls-scanned.txt"), "utf8").split("\n").filter(Boolean) : []);
let dates = [...new Set(Object.values(data).flatMap(b => b.slice(-5).map(x => x.date)))].sort();
if (!scanned.size) dates = dates.slice(-1); // first run: start from the latest session only, nothing back-filled
const todays = [];
for (const d of dates) {
  if (scanned.has(d)) continue;
  const elig = [], sig = [];
  for (const [s, b] of Object.entries(data)) {
    const i = b.findIndex(x => x.date === d); if (i < 160) continue;
    const st = state(b, i); if (!st.eligible) continue;
    const last = rows.filter(r => r.symbol === s && r.kind === "signal").map(r => r.signal_date).sort().pop();
    const sinceLast = last ? b.filter(x => x.date > last && x.date <= d).length : Infinity;
    if (st.signal && sinceLast >= COOL) sig.push([s, st]); else if (!st.signal) elig.push([s, st]);
  }
  // deterministic random control, seeded by the date
  let seed = [...d].reduce((a, ch) => (a * 31 + ch.charCodeAt(0)) | 0, 7);
  const rnd = () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  for (const [s, st] of sig) {
    rows.push({ signal_date: d, symbol: s, kind: "signal", close: st.P, drop_atr: st.drop.toFixed(2), low126: st.low126, gap: st.gap ? 1 : 0, version: FALLS_VERSION });
    todays.push({ d, s, st });
    if (elig.length) { const [rs, rt] = elig.splice(Math.floor(rnd() * elig.length), 1)[0]; rows.push({ signal_date: d, symbol: rs, kind: "random", close: rt.P, drop_atr: rt.drop.toFixed(2), low126: rt.low126, gap: rt.gap ? 1 : 0, version: FALLS_VERSION }); }
  }
  scanned.add(d);
}

// 2. fill entries and exits as bars arrive
for (const r of rows) {
  const b = data[r.symbol]; if (!b || r.net) continue;
  const i = b.findIndex(x => x.date === r.signal_date); if (i < 0 || i + 1 >= b.length) continue;
  const en = i + 1, E = b[en].open + tick(b[en].close);
  r.entry_date = b[en].date; r.entry = E.toFixed(4);
  const seen = b.slice(en, Math.min(b.length, en + HOLD));
  r.max_up = (Math.max(...seen.map(x => x.high)) / E - 1).toFixed(4);
  r.max_down = (Math.min(...seen.map(x => x.close)) / E - 1).toFixed(4);
  if (en + HOLD - 1 < b.length) {
    const X = b[en + HOLD - 1].close - tick(b[en + HOLD - 1].close);
    r.exit_date = b[en + HOLD - 1].date; r.exit = X.toFixed(4); r.net = (X / E - 1 - 6 / 5000).toFixed(4);
  }
}
rows.sort((a, b) => (a.signal_date < b.signal_date ? -1 : a.signal_date > b.signal_date ? 1 : a.kind < b.kind ? 1 : -1));
fs.writeFileSync(csvFile, COLS.join(",") + "\n" + rows.map(r => COLS.map(k => r[k] ?? "").join(",")).join("\n") + "\n");
fs.writeFileSync(path.join(out, "falls-scanned.txt"), [...scanned].sort().join("\n") + "\n");

// 3. summary
const pc = x => (Number.isFinite(x) ? (100 * x).toFixed(1) + "%" : "—");
const closed = k => rows.filter(r => r.kind === k && r.net !== undefined && r.net !== "");
const S = closed("signal"), R = closed("random");
const open = rows.filter(r => r.kind === "signal" && !(r.net !== undefined && r.net !== ""));
let md = `# Live paper tracking: big falls near 6-month lows (${FALLS_VERSION})\n\nUpdated ${new Date().toISOString().slice(0, 16).replace("T", " ")} UTC. Paper only, not trading advice. Rules frozen on 2026-12-23 (research/falls-live.mjs). Universe: ${uni.symbols.length} ASX stocks under $2 with liquidity. Buy at the next open, sell 21 sessions later, after Stake costs and one tick each way.\n\n`;
md += `| | Closed trades | Mean net per trade | Closed higher | Reached +10% | Fell 10% at some point |\n|---|---|---|---|---|---|\n`;
for (const [n, X] of [["Signals", S], ["Random control", R]])
  md += `| ${n} | ${X.length} | ${pc(mean(X.map(r => +r.net)))} | ${pc(X.filter(r => +r.net > 0).length / X.length)} | ${pc(X.filter(r => +r.max_up >= 0.1).length / X.length)} | ${pc(X.filter(r => +r.max_down <= -0.1).length / X.length)} |\n`;
md += `\nReview due at 30 closed signal trades (${S.length}/30). Open signal trades: ${open.length}.\n\n## Open signal trades\n\n| Signal date | Symbol | Close | Fall (ATR) | 6-month low | Gap (news?) | Entry | So far best / worst |\n|---|---|---|---|---|---|---|---|\n`;
for (const r of open) md += `| ${r.signal_date} | ${r.symbol}${WATCH.includes(r.symbol) ? " (watch)" : ""} | ${(+r.close).toFixed(3)} | ${r.drop_atr} | ${(+r.low126).toFixed(3)} | ${r.gap === "1" || r.gap === 1 ? "yes" : "no"} | ${r.entry ? (+r.entry).toFixed(3) + " on " + r.entry_date : "next open"} | ${r.max_up ? pc(+r.max_up) + " / " + pc(+r.max_down) : "—"} |\n`;
if (todays.length) md += `\nNew signals this run: ${todays.map(t => t.s + " (" + t.d + ")").join(", ")}.\n`;
const watchHits = todays.filter(t => WATCH.includes(t.s));
md += watchHits.length ? `\n**Watch list signal:** ${watchHits.map(t => t.s + " on " + t.d).join(", ")}.\n` : "";
if (errors.length) md += `\nNo data this run: ${errors.join(", ")}.\n`;
fs.writeFileSync(path.join(out, "falls-live.md"), md);
console.log(`falls-live: ${todays.length} new signals, ${S.length} closed, ${open.length} open, ${errors.length} without data`);
