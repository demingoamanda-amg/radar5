# Radar5

Private watchlist app: levels, touch probabilities and a daily-trend signal for the 5 stocks you choose. Installable PWA (iPhone: Safari → Share → Add to Home Screen).

- `index.html`, `app.js`, `styles.css`: the app (served by GitHub Pages).
- `config.js`: address of the data server (Cloudflare Worker). Can also be set in Settings.
- `worker/worker.js`: Cloudflare Worker that proxies Yahoo Finance chart and search data with CORS.
- Charts: [TradingView Lightweight Charts™](https://www.tradingview.com/lightweight-charts/) (Apache 2.0, see `vendor/`).

Data from Yahoo Finance is unofficial and may be delayed. Personal use only; not financial advice.
