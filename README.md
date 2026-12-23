# Radar5

Private watchlist app: levels, touch probabilities and a daily-trend signal for the 5 stocks you choose. Installable PWA (iPhone: Safari → Share → Add to Home Screen).

- `public/`: the app (index.html, app.js, styles.css, icons, service worker).
- `worker/worker.js`: Cloudflare Worker. Serves `public/` and proxies Yahoo Finance chart and search data under `/api`.
- `wrangler.jsonc`: deploy config used by Cloudflare when this repository is pushed.
- Charts: [TradingView Lightweight Charts™](https://www.tradingview.com/lightweight-charts/) (Apache 2.0, see `vendor/`).

Data from Yahoo Finance is unofficial and may be delayed. Personal use only; not financial advice.

## Model research

The app's probabilities are tested on a fixed list of ASX stocks (`research/universe.json`), with no user data.

- `research/daily.mjs`: after each ASX close, logs what the app predicts for every stock (levels, 1/5/10 sessions) and, once the window has passed, whether the level was touched. Runs daily from `.github/workflows/model-log.yml`.
- `research/backtest.mjs`: walk-forward backtest on 5 years of daily data. Candidate improvements are fitted only on earlier years and scored on later ones; one is adopted only if it beats the app in every test year. Runs from `.github/workflows/backtest.yml`.
- `research/range.mjs`: walk-forward backtest of the projected high and low (quantiles of the highest high and lowest low of the next 1/5/10 sessions). It scores coverage (does the real high land below the 10/50/90% levels as often as promised) and quantile error against the volatility model inverted, an ATR band and the naive "last high repeats". It is an extra output with its own `RANGE_VERSION`; it does not change the touch probabilities or `MODEL_VERSION`. Runs with the backtest; results in `range/results.md` on the `model-log` branch.
- `research/train.mjs`: daily training, right after the daily log. Refits two challengers (blend and logistic recalibration) on every forward-log prediction already resolved, freezes their probabilities for the new predictions before outcomes are known, and keeps the cumulative prospective Brier/log loss of app, model, base rate and challengers in `train/history.csv`. Also keeps ChatGPT's register 52 (BASE-EMP-v1, BOE and CXL, 5/21/63/126 sessions) with Brier, log loss, P10-P90 coverage and interval score. It only reports; it never changes the app, `MODEL_VERSION` or the adoption rule. Results in `train/summary.md`.
- `research/prior.mjs`: rebuilds the 5-year backtest predictions of the study universe and stores, per horizon, the blend Brier sums and fitted logistic weights in `train/prior.json` (monthly, with the backtest). `train.mjs` (train-v2) starts the challengers from this prior and adds the forward-log rows on top. The prior is training data only, used for log dates after its last known outcome, and never counted as a forward score.
- `research/direction.mjs`: direction panel (22 Dec 2026). For every stock of the study universe, CXL (`universe-watch.json`) and the uranium lists, it freezes each session P(close after 5/21/63 sessions is above today's close) from two models: ChatGPT's base frequency and a trend-conditioned frequency (21-session return and close vs 50-session average), and scores them when the window closes against a coin flip, with a 95% interval bootstrapped over origin dates. Prospective only. Results in `train/direction.md`; live watch-list forecasts (BOE, CXL, MI6, CXO, OBM) with their track record in `train/current.md`.
- Uranium extension (13 Dec 2026): `research/universe-uranium-asx.json` (ASX holdings of the URNM ETF not already in the study universe) is logged after the ASX close to `log-uranium-asx/`, and `research/universe-uranium-us.json` (US, Canada, London and Hong Kong holdings) after the US close to `log-uranium-us/` by `.github/workflows/model-log-us.yml`, which also retrains. Training runs twice a day and uses all logs; scores are reported per set, and only the frozen study universe (core) counts for eligibility. The study universe in `universe.json` is unchanged.
- Results are written to the `model-log` branch (`log/summary.md`, `backtest/results.md`), so `main` and the deploy are not touched.

Validation rules (frozen 30 Nov 2026): the universe, the maths (`MODEL_VERSION` in `research/lib.mjs`) and the adoption rule do not change during the study. The backtest years are reused every month, so a backtest win only makes a candidate eligible; it is adopted in the app only after it also beats the current model on forward-log predictions dated after the candidate was frozen. Every change to the maths gets a new `MODEL_VERSION`, so logged predictions always say which version made them.

## Live paper tracking: big falls near lows (`research/falls-live.mjs`)

Research only, no real money. Rules frozen on 2026-12-23 (see `research/study/prereg-caidas.md`): a 10-session fall of at least
4 x ATR14 to within 10% of the 6-month low, on the frozen list `research/universe-falls.json` (113 ASX stocks under $2 with
liquidity). Paper trade: buy at the next open, sell 21 sessions later, after Stake costs and one tick each way, next to a random
eligible stock of the same day. The daily workflow writes `train/falls-live.csv` and `train/falls-live.md` on `model-log`.
Review at 30 closed signal trades. It does not change the app, `MODEL_VERSION` or the frozen validation rules.
