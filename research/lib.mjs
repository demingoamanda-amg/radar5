// Shared maths for the model research scripts. The probability code is a copy of
// public/app.js (analyse/emp/model) so that what we log is exactly what the app shows.
// If you change the maths in the app, change it here too and bump MODEL_VERSION.
export const MODEL_VERSION = "app-2026-11";
export const HORIZONS = [1, 5, 10];
export const WINDOW = 505; // the app loads range=2y of daily bars (~505 sessions)

const erf = x => { const t = 1 / (1 + 0.3275911 * Math.abs(x)); const y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x); return x >= 0 ? y : -y; };
const Phi = x => 0.5 * (1 + erf(x / Math.SQRT2));
export const model = (S, L, s, T) => (T > 0 && s > 0 ? Math.min(1, 2 * (1 - Phi(Math.abs(Math.log(L / S)) / (s * Math.sqrt(T))))) : 0);
const sd = a => { const m = a.reduce((x, y) => x + y, 0) / a.length; return Math.sqrt(a.reduce((x, y) => x + (y - m) ** 2, 0) / (a.length - 1)); };
const mean = a => a.reduce((x, y) => x + y, 0) / a.length;

export function emp(c, h, l, S, L, n) {
  const r = L / S, m = c.length - n; if (m < 20) return [null, 0]; let k = 0;
  for (let i = 0; i < m; i++) {
    if (r >= 1) { let x = -Infinity; for (let j = i + 1; j <= i + n; j++) x = Math.max(x, h[j]); if (x / c[i] >= r) k++; }
    else { let x = Infinity; for (let j = i + 1; j <= i + n; j++) x = Math.min(x, l[j]); if (x / c[i] <= r) k++; }
  }
  return [k / m, m];
}

// bars: [{date, open, high, low, close}] oldest first, last bar = the session we predict from.
export function analyse(bars) {
  if (!bars || bars.length < 70) return null;
  const c = bars.map(b => b.close), h = bars.map(b => b.high), l = bars.map(b => b.low);
  const P = c[c.length - 1];
  const r = []; for (let i = 1; i < c.length; i++) r.push(Math.log(c[i] / c[i - 1]));
  const s = sd(r.slice(-60));
  const s20 = mean(c.slice(-20)), s50 = mean(c.slice(-50));
  const mx = n => Math.max(...h.slice(-n)), mn = n => Math.min(...l.slice(-n));
  const raw = [["20-session high", mx(20)], ["60-session high", mx(60)], ["50-session average", s50], ["20-session low", mn(20)], ["60-session low", mn(60)]]
    .filter(x => Number.isFinite(x[1]) && Math.abs(x[1] / P - 1) > 0.004).sort((a, b) => b[1] - a[1]);
  const lv = []; for (const x of raw) if (!lv.some(y => Math.abs(y[1] / x[1] - 1) < 0.015)) lv.push(x);
  const levels = lv.map(([name, L]) => {
    const o = { name, L, up: L > P, dist: L / P - 1 };
    for (const n of HORIZONS) { const [e, m] = emp(c, h, l, P, L, n); o["e" + n] = e; o["n" + n] = m; o["m" + n] = model(P, L, s, n); }
    return o;
  });
  const reg = P > s50 && s20 > s50 ? "up" : P < s50 && s20 < s50 ? "down" : "flat";
  return { P, s, s20, s50, reg, levels };
}

// Did price touch level L within the n sessions after index i? null if not enough bars yet.
export function touched(bars, i, L, up, n) {
  if (i + n >= bars.length) return null;
  for (let j = i + 1; j <= i + n; j++) if (up ? bars[j].high >= L : bars[j].low <= L) return 1;
  return 0;
}

// ---------- data ----------
const UA = "Mozilla/5.0 (compatible; Radar5-research/1.0)";
export function parseYahoo(j) {
  const r = j && j.chart && j.chart.result && j.chart.result[0];
  if (!r) throw new Error((j && j.chart && j.chart.error && j.chart.error.description) || "No data");
  const q = r.indicators.quote[0], t = r.timestamp || [], tz = (r.meta && r.meta.exchangeTimezoneName) || "Australia/Sydney";
  const fmt = new Intl.DateTimeFormat("en-CA", { timeZone: tz, year: "numeric", month: "2-digit", day: "2-digit" });
  const bars = [];
  for (let i = 0; i < t.length; i++) {
    const o = q.open[i], h = q.high[i], l = q.low[i], c = q.close[i];
    if (![o, h, l, c].every(Number.isFinite) || c <= 0) continue;
    const date = fmt.format(new Date(t[i] * 1000));
    const b = { date, open: o, high: Math.max(h, o, c), low: Math.min(l, o, c), close: c };
    if (bars.length && bars[bars.length - 1].date === date) bars[bars.length - 1] = b; else bars.push(b);
  }
  return bars;
}

export async function fetchBars(sym, range, api) {
  const urls = [];
  if (api) urls.push(`${api.replace(/\/+$/, "")}/chart?symbol=${encodeURIComponent(sym)}&range=${range}&interval=1d`);
  for (const h of ["https://query1.finance.yahoo.com", "https://query2.finance.yahoo.com"])
    urls.push(`${h}/v8/finance/chart/${encodeURIComponent(sym)}?range=${range}&interval=1d&includePrePost=false`);
  let err;
  for (const u of urls) {
    for (let k = 0; k < 2; k++) {
      try {
        const r = await fetch(u, { headers: { "user-agent": UA, accept: "application/json" } });
        if (!r.ok) throw new Error("HTTP " + r.status);
        return parseYahoo(await r.json());
      } catch (e) { err = e; await new Promise(res => setTimeout(res, 1500)); }
    }
  }
  throw new Error(`${sym}: ${err && err.message}`);
}

// ---------- scoring ----------
export const clip = p => Math.min(0.995, Math.max(0.005, p));
export const brier = (p, y) => (p - y) ** 2;
export const logloss = (p, y) => -(y ? Math.log(clip(p)) : Math.log(1 - clip(p)));

export function calibration(rows, key, bins = [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1.0001]) {
  const out = bins.slice(0, -1).map((lo, i) => ({ lo, hi: Math.min(1, bins[i + 1]), n: 0, p: 0, y: 0 }));
  for (const r of rows) { const p = r[key]; if (!Number.isFinite(p)) continue; const b = out.find(x => p >= x.lo && p < (x.hi === 1 ? 1.0001 : x.hi)); b.n++; b.p += p; b.y += r.y; }
  return out.filter(b => b.n).map(b => ({ range: `${Math.round(b.lo * 100)}-${Math.round(b.hi * 100)}%`, n: b.n, predicted: b.p / b.n, happened: b.y / b.n }));
}

export const pct = (x, d = 1) => (Number.isFinite(x) ? (x * 100).toFixed(d) + "%" : "—");
