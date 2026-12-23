# Strategy B research (2-4 $ ASX stocks): pre-registered (written 2026-12-23 08:15 UTC, before any result)

Research only: strategy A, its paper tracking and the alerts are untouched; B is not started.

## Universe and price
Same Yahoo daily bars (~1,800 codes with data, from 2008). Price band uses the price the stock actually had on each
date: Yahoo closes are split/consolidation-adjusted, so they are un-adjusted with Yahoo's split events
(price_on_date = adjusted close x product of split ratios after that date). No dividend adjustment is used.
Band: unadjusted close 2.00-4.00 $ on the signal day. Liquidity: 30-session average traded value >= 2 M A$/day.
Bias: only stocks listed today.

## Periods
DESIGN: signals 2008-01 to 2020-12. HOLDOUT: 2021-01 to 2026-12, used once, at the end, only for ideas that pass DESIGN.

## Ideas (4 tests on DESIGN: 98.75% intervals, bootstrap over months)
- A0 Strategy A's rule in the band (from prereg-caidas.md): 10-session fall >= 4 x ATR14 to within 10% of the 126-session
  low; buy next open, sell at the close 21 sessions later. (Checks A in 2-4 $ only.)
- B1 Pullback in an uptrend (short-term overreaction): close > 200-session average and RSI(2) < 10; buy next open; sell at
  the next open after a close above the 5-session average, or after 10 sessions at the close.
- B2 Near the 52-week high (anchoring / underreaction): close within 2% of the 252-session high and a new 20-session
  closing high; buy next open; sell at the next open after a close below the 50-session average, or after 63 sessions.
- B3 3-month momentum: each month end, rank band stocks by return from 68 to 5 sessions ago; hold the top 20% equal
  weight for one month (full turnover assumed). Benchmark: all band stocks equal weight.
One position per stock at a time (B1, B2, A0), at most one A0 event per stock per 20 sessions.

## Costs
Stake A$3 per side on A$5,000 plus one tick (0.01 $) each way for market orders.

## Control
B1, B2, A0: for each trade, a random band stock on the same date with the same exit rule. B3: excess over the band.

## Verdict
An idea PASSES DESIGN if: mean net per trade (B3: monthly excess) > 0 with the 98.75% interval above 0, >= 100 trades
(B3: >= 100 months), and it beats its random control. It is CONFIRMED only if, on HOLDOUT, its mean is > 0 and beats the
control. Confirmed ideas are proposed with exact rules for paper tracking; if none, we say so.
