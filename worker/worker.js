// Radar5 data proxy for Cloudflare Workers (free plan).
// Only forwards two read-only Yahoo Finance endpoints and adds CORS so the app can read them.
// GET /chart?symbol=BOE.AX&range=2y&interval=1d
// GET /search?q=boss
const UA = "Mozilla/5.0 (compatible; Radar5/1.0)";
const SYM = /^[A-Za-z0-9.^=\-]{1,20}$/;
const RANGES = new Set(["1d", "5d", "1mo", "3mo", "6mo", "1y", "2y", "5y"]);
const INTERVALS = new Set(["5m", "15m", "30m", "60m", "1d", "1wk"]);

function cors(body, status = 200, maxAge = 60) {
  return new Response(body, {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "access-control-allow-origin": "*",
      "access-control-allow-methods": "GET, OPTIONS",
      "cache-control": `public, max-age=${maxAge}`,
    },
  });
}
const fail = (msg, status = 400) => cors(JSON.stringify({ error: msg }), status, 0);

async function fetchYahoo(path, ttl) {
  const hosts = ["https://query1.finance.yahoo.com", "https://query2.finance.yahoo.com"];
  let last;
  for (const h of hosts) {
    const r = await fetch(h + path, { headers: { "user-agent": UA, accept: "application/json" }, cf: { cacheTtl: ttl, cacheEverything: true } });
    if (r.ok) return cors(await r.text(), 200, ttl);
    last = r.status;
  }
  return fail("upstream " + last, 502);
}

export default {
  async fetch(req) {
    if (req.method === "OPTIONS") return cors("", 204, 86400);
    if (req.method !== "GET") return fail("method", 405);
    const u = new URL(req.url);
    if (u.pathname === "/chart") {
      const s = u.searchParams.get("symbol") || "";
      const range = u.searchParams.get("range") || "2y";
      const interval = u.searchParams.get("interval") || "1d";
      if (!SYM.test(s) || !RANGES.has(range) || !INTERVALS.has(interval)) return fail("bad params");
      const ttl = interval === "1d" || interval === "1wk" ? 300 : 60;
      return fetchYahoo(`/v8/finance/chart/${encodeURIComponent(s)}?range=${range}&interval=${interval}&includePrePost=false`, ttl);
    }
    if (u.pathname === "/search") {
      const q = (u.searchParams.get("q") || "").slice(0, 40);
      if (!q.trim()) return fail("bad params");
      return fetchYahoo(`/v1/finance/search?q=${encodeURIComponent(q)}&quotesCount=8&newsCount=0&listsCount=0`, 3600);
    }
    if (u.pathname === "/" ) return cors(JSON.stringify({ ok: true, service: "radar5-data" }), 200, 60);
    return fail("not found", 404);
  },
};
