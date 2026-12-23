# Bounce strategy with filters: pre-registered (written 2026-12-23 07:10 UTC, before fetching or looking at new data)

Research only; Amanda's strategy and orders are unchanged.

## Data and the two sets
- Ticker list: union of ASX official lists of 2017-10, 2018-08 and 2026-03 (public copies on GitHub), 3,125 codes,
  which brings back part of the delisted names if Yahoo still has them. Daily bars, Yahoo range=max.
- DISCOVERY set = the 42 stocks already used (already looked at). CONFIRMATION set = every other code (never looked at).
- Same daily filters as before (0.20-2.00, 30-session avg volume >= 3 M, monthly volatility >= 4%, close > EMA50).
- Period: whatever Yahoo has from 2008-01; last 250 sessions needed for the zone.

## Base strategy (reference, unchanged from prereg-rebote.md)
Limit at the zone E, conservative fill-day rule, target 1.05E, stop on a close < 0.97E, max 5 sessions, costs as before.

## Pre-registered variants (7 tests; thresholds are the usual ones, not tuned)
- H1 RSI: only place the order if RSI14 at the signal close < 75 (Amanda's own rule: skip stretched stocks).
- H2 Market: only if the Small Ordinaries (^AXSO) closes above its 50-session average on the signal day.
- H3 Sector: only if the equal-weight 21-session return of the other stocks in the same GICS industry group is > 0.
- H4 Confirmation entry: no limit order. When the low touches E (day j), buy at the close of day j+1 only if
  close[j+1] > close[j] and close[j+1] >= E. Target +5% and stop -3% (on a close) from that entry price.
- H5 Volume at the zone: H4, and the touch day's volume >= 1.5 x the median of the previous 20 sessions and its
  close in the upper half of its range (selling absorbed).
- X1 Exit: base strategy with a resting stop order at 0.97E instead of a close-based stop: filled at the stop, or at
  the open if it gaps below. Worst case inside a day: on the fill day a low <= stop counts as stopped; if target
  and stop are both touched on a later day, the stop counts.
- C Combination fixed now: H4 + H5 + H1 + H2 + X1 (stop order at 0.97 x entry).

## Costs
Stake A$3 per side on 5,000 A$ (0.12%). Market orders (H4/H5 entry at the close, closing exits, gap fills) pay half a
tick plus half a tick slippage. Resting limit or stop fills at the level pay none.

## Verdict per variant (on the CONFIRMATION set; 99.3% intervals = Bonferroni for 7, bootstrap over months)
- CONFIRMED only if: net mean per trade > 0 with the interval above 0, >= 100 trades, beats the random-distance
  control of the same mechanics (as in prereg-rebote.md), and the discovery set points the same way (mean > 0).
- HELPS (filters H1-H3): kept trades beat the dropped ones on the confirmation set, reported with counts.
- Otherwise: not confirmed. If nothing is confirmed we say so.

## Addendum (written 2026-12-23 07:08 UTC, still before any result of this test)
- H6 EMA confluence: only place the order if E is within 1% of the EMA20, EMA50 or EMA100 at the signal close.
- X2 ATR exit: base strategy with a resting stop order at E - 1.5 x ATR14 (signal day) instead of 0.97E; same
  worst-case rules as X1; target unchanged at 1.05E.
- Now 9 tests: intervals become 99.44% (Bonferroni for 9).

## Addendum 2 (written 2026-12-23 07:16 UTC, before running it): previous lows
- H7: limit buy at L = lowest low of the 126 sessions (6 months) that end 21 sessions before the signal day, when
  the close is between 1% and 20% above L. Same filters except close > EMA50 (a stock near a 6-month low is
  rarely above it). Order alive 10 sessions; target 1.05L, stop on a close < 0.97L, max 5 sessions; same costs and
  worst-case rules.
- H8: the same with 252 sessions (12 months).
- Reported also: share that reach +5% within 5 sessions, share that lose the low (close < 0.97L), and the
  average further fall over the next 21 sessions after losing it. Control: same mechanics at a random level of
  the same distance. Now 11 tests: intervals 99.55%.
