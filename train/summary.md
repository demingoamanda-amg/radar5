# Radar5 daily training (train-v2)

Updated 2026-12-17 23:00 UTC. Forward log: 6111 predictions, 3255 resolved; 2735 scored prospectively against the challengers.

Challengers are refitted every trading day on all resolved forward-log rows and frozen before outcomes are known. Brier: lower is better. The app, `MODEL_VERSION` and the adoption rule are not changed by this job.

Sets: core (4977 predictions), uranium (1134 predictions). Core is the frozen study universe; only core counts for eligibility.

## Prospective Brier, cumulative, core

| Horizon | Scored | Sessions | App (shown historical frequency) | Volatility model | Base rate (training average) | Challenger: blend | Challenger: logistic recalibration | Best |
|---|---|---|---|---|---|---|---|---|
| 1 | 1014 | 8 | 0.0483 | 0.0527 | 0.0777 | 0.0487 | 0.0497 | App (shown historical frequency) |
| 5 | 1034 | 8 | 0.0914 | 0.0950 | 0.2255 | 0.0914 | 0.0921 | App (shown historical frequency) |
| 10 | 387 | 3 | 0.1150 | 0.1262 | 0.2500 | 0.1150 | 0.1150 | App (shown historical frequency) |

## Prospective Brier, cumulative, uranium

| Horizon | Scored | Sessions | App (shown historical frequency) | Volatility model | Base rate (training average) | Challenger: blend | Challenger: logistic recalibration | Best |
|---|---|---|---|---|---|---|---|---|
| 1 | 300 | 4 | 0.0311 | 0.0291 | 0.0736 | 0.0303 | 0.0304 | Volatility model |
| 5 | 0 | 0 | — | — | — | — | — | — |
| 10 | 0 | 0 | — | — | — | — | — | — |

Eligible for review (at least 20 sessions and 2000 scored rows, and at least 1% better Brier than the app): none yet.

## Trend, core (last 10 runs, Brier app → best challenger)

| Run | 1 session | 5 sessions | 10 sessions |
|---|---|---|---|
| 2026-12-08 | 0.0373 → 0.0379 (130) | 0.0758 → 0.0758 (128) | — |
| 2026-12-09 | 0.0355 → 0.0358 (256) | 0.0828 → 0.0828 (257) | — |
| 2026-12-10 | 0.0390 → 0.0388 (384) | 0.0897 → 0.0897 (387) | — |
| 2026-12-11 | 0.0494 → 0.0494 (514) | 0.0947 → 0.0947 (520) | — |
| 2026-12-12 | 0.0494 → 0.0494 (514) | 0.0947 → 0.0947 (520) | — |
| 2026-12-13 | 0.0494 → 0.0494 (514) | 0.0947 → 0.0947 (520) | — |
| 2026-12-14 | 0.0495 → 0.0497 (640) | 0.0930 → 0.0930 (650) | — |
| 2026-12-15 | 0.0492 → 0.0496 (766) | 0.0913 → 0.0913 (776) | 0.1124 → 0.1124 (128) |
| 2026-12-16 | 0.0508 → 0.0511 (891) | 0.0896 → 0.0896 (904) | 0.1100 → 0.1100 (257) |
| 2026-12-17 | 0.0483 → 0.0487 (1014) | 0.0914 → 0.0914 (1034) | 0.1150 → 0.1150 (387) |

Latest fit (2026-12-17): 1s: 1631 forward rows + 128481 backtest rows, blend weight on historical 0.75; 5s: 904 forward rows + 127967 backtest rows, blend weight on historical 0.7; 10s: 257 forward rows + 127319 backtest rows, blend weight on historical 0.65.

## Register 52 (BASE-EMP-v1, BOE and CXL, ChatGPT spec)

Event: close at maturity strictly above the origin close. Neutral Brier 0.25. Interval score on log returns, P10-P90 (lower is better).

| Symbol | Horizon | Matured | Brier | vs 0.5 | Log loss | P10-P90 coverage | Interval score |
|---|---|---|---|---|---|---|---|
| BOE.AX | 5 | 6 | 0.2542 | worse | 0.7016 | 100.0% | 0.2300 |
| BOE.AX | 21 | 0 | — | — | — | — | — |
| BOE.AX | 63 | 0 | — | — | — | — | — |
| BOE.AX | 126 | 0 | — | — | — | — | — |
| CXL.AX | 5 | 6 | 0.1743 | better | 0.5405 | 100.0% | 0.2615 |
| CXL.AX | 21 | 0 | — | — | — | — | — |
| CXL.AX | 63 | 0 | — | — | — | — | — |
| CXL.AX | 126 | 0 | — | — | — | — | — |

76 register rows still open. Overlapping windows: matured rows are not independent.
