# Radar5 daily training (train-v2)

Updated 2026-12-18 23:02 UTC. Forward log: 6723 predictions, 3777 resolved; 3257 scored prospectively against the challengers.

Challengers are refitted every trading day on all resolved forward-log rows and frozen before outcomes are known. Brier: lower is better. The app, `MODEL_VERSION` and the adoption rule are not changed by this job.

Sets: core (5355 predictions), uranium (1368 predictions). Core is the frozen study universe; only core counts for eligibility.

## Prospective Brier, cumulative, core

| Horizon | Scored | Sessions | App (shown historical frequency) | Volatility model | Base rate (training average) | Challenger: blend | Challenger: logistic recalibration | Best |
|---|---|---|---|---|---|---|---|---|
| 1 | 1139 | 9 | 0.0479 | 0.0523 | 0.0750 | 0.0483 | 0.0492 | App (shown historical frequency) |
| 5 | 1160 | 9 | 0.0918 | 0.0953 | 0.2172 | 0.0918 | 0.0924 | App (shown historical frequency) |
| 10 | 520 | 4 | 0.1161 | 0.1263 | 0.2500 | 0.1161 | 0.1161 | App (shown historical frequency) |

## Prospective Brier, cumulative, uranium

| Horizon | Scored | Sessions | App (shown historical frequency) | Volatility model | Base rate (training average) | Challenger: blend | Challenger: logistic recalibration | Best |
|---|---|---|---|---|---|---|---|---|
| 1 | 378 | 5 | 0.0345 | 0.0337 | 0.0753 | 0.0339 | 0.0338 | Volatility model |
| 5 | 60 | 1 | 0.0497 | 0.0556 | 0.1082 | 0.0497 | 0.0464 | Challenger: logistic recalibration |
| 10 | 0 | 0 | — | — | — | — | — | — |

Eligible for review (at least 20 sessions and 2000 scored rows, and at least 1% better Brier than the app): none yet.

## Trend, core (last 10 runs, Brier app → best challenger)

| Run | 1 session | 5 sessions | 10 sessions |
|---|---|---|---|
| 2026-12-09 | 0.0355 → 0.0358 (256) | 0.0828 → 0.0828 (257) | — |
| 2026-12-10 | 0.0390 → 0.0388 (384) | 0.0897 → 0.0897 (387) | — |
| 2026-12-11 | 0.0494 → 0.0494 (514) | 0.0947 → 0.0947 (520) | — |
| 2026-12-12 | 0.0494 → 0.0494 (514) | 0.0947 → 0.0947 (520) | — |
| 2026-12-13 | 0.0494 → 0.0494 (514) | 0.0947 → 0.0947 (520) | — |
| 2026-12-14 | 0.0495 → 0.0497 (640) | 0.0930 → 0.0930 (650) | — |
| 2026-12-15 | 0.0492 → 0.0496 (766) | 0.0913 → 0.0913 (776) | 0.1124 → 0.1124 (128) |
| 2026-12-16 | 0.0508 → 0.0511 (891) | 0.0896 → 0.0896 (904) | 0.1100 → 0.1100 (257) |
| 2026-12-17 | 0.0483 → 0.0487 (1014) | 0.0914 → 0.0914 (1034) | 0.1150 → 0.1150 (387) |
| 2026-12-18 | 0.0479 → 0.0483 (1139) | 0.0918 → 0.0918 (1160) | 0.1161 → 0.1161 (520) |

Latest fit (2026-12-18): 1s: 1834 forward rows + 128481 backtest rows, blend weight on historical 0.75; 5s: 1034 forward rows + 127967 backtest rows, blend weight on historical 0.7; 10s: 387 forward rows + 127319 backtest rows, blend weight on historical 0.65.

## Register 52 (BASE-EMP-v1, BOE and CXL, ChatGPT spec)

Event: close at maturity strictly above the origin close. Neutral Brier 0.25. Interval score on log returns, P10-P90 (lower is better).

| Symbol | Horizon | Matured | Brier | vs 0.5 | Log loss | P10-P90 coverage | Interval score |
|---|---|---|---|---|---|---|---|
| BOE.AX | 5 | 7 | 0.2539 | worse | 0.7009 | 100.0% | 0.2298 |
| BOE.AX | 21 | 0 | — | — | — | — | — |
| BOE.AX | 63 | 0 | — | — | — | — | — |
| BOE.AX | 126 | 0 | — | — | — | — | — |
| CXL.AX | 5 | 7 | 0.1743 | better | 0.5403 | 100.0% | 0.2614 |
| CXL.AX | 21 | 0 | — | — | — | — | — |
| CXL.AX | 63 | 0 | — | — | — | — | — |
| CXL.AX | 126 | 0 | — | — | — | — | — |

82 register rows still open. Overlapping windows: matured rows are not independent.
