# Blind test of Amanda's bounce strategy: pre-registered rules (written 2026-12-23 06:15 UTC, before any result)

Rules taken from /mnt/project-files/trading/reglas_rebote_backtest.md (the BOE thread's own description).

## Universe and filters (checked every session with data up to that close only)
- All ASX stocks we have bars for: the 32 core, 5 uranium ASX, CXL, plus EL8, TCG, HLS, AMI (42).
  Known bias: these are today's listed names (no delisted stocks), which favours the strategy.
- Close between 0.20 and 2.00; 30-session average volume >= 3 M shares; monthly volatility
  (mean of (high-low)/low over 21 sessions) >= 4%; close above EMA50.

## Zone (same as revision_rebote.py, using the last 250 sessions before the signal day)
- Case at level E: close[j-1] > 1.01E and low[j] <= E, 5-session cool-down; outcome as in sim(): rebound if a high
  reaches 1.05E within 5 sessions (from the touch day) before a close < 0.97E. Only cases whose 5 sessions ended
  before the signal day count.
- Scan E in ticks (0.005; 0.001 below 0.10) from 1% to 20% below the close. A tick qualifies with >= 6 cases and
  >= 65% rebounds. The order goes at the highest E that sits in a run of >= 3 consecutive qualifying ticks.

## Trade
- Limit buy at E placed after the signal close, alive for up to 10 sessions (re-evaluated after that). One order or
  position per stock at a time.
- Fill: if open <= E, at the open; else only if low < E (strictly through; touching exactly is not assumed filled).
  Variant reported: fill when low <= E.
- Sell limit at 1.05E. Stop: a close < 0.97E exits at that close. Time: exit at the close of the 5th session counting
  the buy day. Fill day: the target counts only if the open was <= E (else we cannot know the high came after the fill).
  Variant reported: optimistic (as in sim()).
- Gaps: a target gap-open above 1.05E fills at the open.

## Costs (Stake, checked 2026-12-23 on hellostake.com: A$3 per trade up to A$30,000)
- 5,000 A$ per trade: 2 x 3 A$ = 0.12% round trip. Spread: exits at the close (stop/time) pay half a tick of the price
  plus half a tick slippage; limit fills (buy, target) pay none.

## Verdict
- Main metric: mean net return per trade, 95% interval by bootstrap over calendar months (trades are correlated
  in time). Evaluation 2018-01 to 2026-12.
- WINS: interval entirely above 0, positive in both halves (2018-2021, 2022-2026) and >= 100 trades.
- LOSES: interval entirely below 0.
- Otherwise: cannot tell.
- Control (does the zone add anything?): same mechanics, but E = the same distance below the close chosen without
  the history test, on every eligible stock-day. Reported, not part of the verdict.
- MI6, OBM and CXO trades reported separately (too few to judge alone).
