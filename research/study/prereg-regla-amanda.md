# Amanda's rule, all together (pre-registered 2026-12-23 08:32 UTC, before running)

Research only: strategy A, its paper tracking and the alerts are unchanged.
Context: her real trades (Trading tab of the tax register) were reconstructed first; see results file. That look is
descriptive only and was done before this rule was written, so this rule is partly shaped by those 7 trades.

## Signal on day j (all conditions together, data up to the close of j)
1. Level: the low of day j is within 2% of at least 2 earlier lows (days j-250..j-6) that each bounced: a high >= +5%
   above that low within the next 5 sessions.
2. Buying volume: volume of day j >= 1.5 x the median of the 20 previous sessions, and the close of day j in the upper
   half of the day's range.
3. RSI14 at the close of j <= 35 (oversold), OR the stock is in an uptrend (close > 50-session average and that
   average higher than 10 sessions ago) with RSI14 between 40 and 60.
Entry: next session's open (after the signal candle closes). One position per stock at a time.

## Exits (2, fixed)
- XA: strategy A's exits: sell limit +5% above entry, stop on a close < 0.97 x entry, max 5 sessions (target on the
  entry day only counted if... entry is at the open, so a later high on that day counts; a close stop on that day too).
- XH: hold 21 sessions, as in her large-cap trades; exit at the close.

## Bands (unadjusted price on day j, as in prereg-estrategiaB.md) and liquidity
0.20-2 $, 2-4 $, > 4 $; 30-session traded value >= 1 M A$/day.

## Costs and control
Stake A$3 per side on A$5,000 plus one tick each way (0.005 below 2 $, 0.01 from 2 $). Control: a random stock of the same
band on the same date, same exit.

## Periods and verdict
DESIGN 2008-2020, HOLDOUT 2021-2026 (once, only if DESIGN passes). 6 tests (3 bands x 2 exits): 99.17% intervals,
bootstrap over months. Ideas tested so far on these data: many (see results files); this is idea 6 for strategy B.
PASSES DESIGN if mean net per trade > 0 with interval above 0, >= 100 trades and beats the control.
CONFIRMED if, on HOLDOUT, mean > 0 and beats the control. Reported: trades, hit rate, average win, average loss.
