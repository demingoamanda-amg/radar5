# Bigger stocks: big-fall rule and 3-month momentum (pre-registered 2026-12-23 08:08 UTC, before running)

Research only; the live strategy, alerts and paper tracking are unchanged.

## Data and groups
Same Yahoo daily bars (3,125-code list, ~1,800 with data, from 2008). No market-cap history is available, so size is
proxied by liquidity: 30-session average traded value (close x volume). Groups, checked each day with past data only:
- price < 2 $ or >= 2 $, crossed with
- traded value 0.5-5 M A$/day ("less liquid") or >= 5 M A$/day ("liquid").
This 2 x 2 split separates the price effect from the liquidity effect. Bias: only stocks listed today.

## Test 1: big falls near lows (rule frozen in prereg-caidas.md, not re-tuned)
Event: 10-session fall >= 4 x ATR14 (ATR on day i-10) and close within 10% of the 126-session low; one event per
stock per 20 sessions. The monthly-volatility and 3 M-share filters are replaced by the group definitions above.
Entries E1 (next open) and E2 (first close above the previous high, then next open); exits after 5, 10, 21 sessions.
Costs: A$3 per side on A$5,000 plus one tick each way (tick 0.005 below 2 $, 0.01 from 2 $; 0.001 below 0.10).
Control: random stock-day of the same group and date pattern (2% of eligible days). 24 tests: 99.79% intervals.
Main comparison: E1 at 21 sessions (the one tracked live), liquid >= 2 $ vs < 2 $.
Verdict per group: WINS if the interval is above 0, >= 100 trades and beats the control; LOSES if below 0; else cannot tell.

## Test 2: 3-month momentum in the liquid >= 2 $ group
At each month end: rank stocks of that group by the return from 68 to 5 sessions ago; buy the top 10% equal weight,
hold one month. Compare with holding the whole group equal weight and with the bottom 10%. Costs: full turnover
each month, A$6 on A$5,000 plus one tick each way per position. Metric: monthly return of top minus the whole group,
95% interval by bootstrap over months. Holdout: 2025-01 onwards, reported separately.
WINS if the interval is above 0, positive in 2008-2016 and 2017-2024, and the holdout is positive. Else not shown.
