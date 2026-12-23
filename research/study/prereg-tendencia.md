# Trend-following test: pre-registered rules (written 2026-12-23 07:00 UTC, before any result)

Research only; Amanda's strategy and orders are unchanged.

## Universe, filters, data
Same 42 ASX stocks and daily filters as prereg-rebote.md (close 0.20-2.00, 30-session average volume >= 3 M,
monthly volatility >= 4%, close > EMA50), checked with data up to the signal close only.
Known bias: only stocks listed today; for trend following this can inflate results a lot (the losers that
were delisted are missing). Tests already run on these data: about 42 (30 direction, 6 barrier, 4 holding
periods, 2 here), so a single good number is weak evidence.

## Entry (both versions)
Signal: close at a new 50-session closing high while the filters pass. Buy at the next session's open.
One position per stock at a time.

## Exits (two versions, nothing else varied)
- V1 "chandelier": exit at the next open after a close below (highest close since entry - 3 x ATR14 at entry).
- V2 "EMA20": exit at the next open after a close below the 20-session EMA.
- Both: safety cap of 63 sessions (exit at the close).

## Costs
5,000 A$ per trade, Stake A$3 per side (0.12% round trip). Market orders at the open pay half a tick plus half a
tick slippage on entry and on exit (exits at a close pay the same).

## Benchmarks
- Random: for each trade, a random stock that passes the filters on the same signal date, same exit rule.
- Hold the set: equal-weight average return of all eligible stocks of that date over the same entry-exit dates.
Excess = trade net return - hold-the-set return over the same dates.

## Periods
Main: entries 2018-01 to 2025-12. Holdout: entries from 2026-01 (reported, never used to choose anything).

## Verdict (per version, 97.5% intervals = Bonferroni for 2, bootstrap over months)
- WINS: net mean > 0 with interval above 0, excess vs hold-the-set > 0 with interval above 0, >= 100 trades in
  the main period, holdout net mean > 0, and still positive without the 5 best trades.
- LOSES: net or excess interval entirely below 0.
- Otherwise: cannot tell. Anything that is not WINS means we do not adopt it.
Also reported: win rate, average win and loss, average duration, worst losing streak, max drawdown of the
cumulative per-trade sum, share of total profit from the 5 best trades.
