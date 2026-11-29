# Radar5

Private watchlist app: levels, touch probabilities and a daily-trend signal for the 5 stocks you choose. Installable PWA (iPhone: Safari → Share → Add to Home Screen).

- `public/`: the app (index.html, app.js, styles.css, icons, service worker).
- `worker/worker.js`: Cloudflare Worker. Serves `public/` and proxies Yahoo Finance chart and search data under `/api`.
- `wrangler.jsonc`: deploy config used by Cloudflare when this repository is pushed.
- Charts: [TradingView Lightweight Charts™](https://www.tradingview.com/lightweight-charts/) (Apache 2.0, see `vendor/`).

Data from Yahoo Finance is unofficial and may be delayed. Personal use only; not financial advice.
