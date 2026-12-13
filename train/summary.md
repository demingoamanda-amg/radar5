# Radar5 daily training (train-v1)

Updated 2026-12-13 22:06 UTC. Forward log: 3660 predictions, 1554 resolved; 1034 scored prospectively against the challengers.

Challengers are refitted every trading day on all resolved forward-log rows and frozen before outcomes are known. Brier: lower is better. The app, `MODEL_VERSION` and the adoption rule are not changed by this job.

Sets: core (3480 predictions), uranium (180 predictions). Core is the frozen study universe; only core counts for eligibility.

## Prospective Brier, cumulative, core

| Horizon | Scored | Sessions | App (shown historical frequency) | Volatility model | Base rate (training average) | Challenger: blend | Challenger: logistic recalibration | Best |
|---|---|---|---|---|---|---|---|---|
| 1 | 514 | 4 | 0.0494 | 0.0520 | 0.0767 | 0.0494 | 0.0520 | App (shown historical frequency) |
| 5 | 520 | 4 | 0.0947 | 0.0997 | 0.2500 | 0.0947 | 0.0947 | App (shown historical frequency) |
| 10 | 0 | 0 | — | — | — | — | — | — |

## Prospective Brier, cumulative, uranium

| Horizon | Scored | Sessions | App (shown historical frequency) | Volatility model | Base rate (training average) | Challenger: blend | Challenger: logistic recalibration | Best |
|---|---|---|---|---|---|---|---|---|
| 1 | 0 | 0 | — | — | — | — | — | — |
| 5 | 0 | 0 | — | — | — | — | — | — |
| 10 | 0 | 0 | — | — | — | — | — | — |

Eligible for review (at least 20 sessions and 2000 scored rows, and at least 1% better Brier than the app): none yet.

## Trend, core (last 10 runs, Brier app → best challenger)

| Run | 1 session | 5 sessions | 10 sessions |
|---|---|---|---|
| 2026-12-07 | — | — | — |
| 2026-12-08 | 0.0373 → 0.0379 (130) | 0.0758 → 0.0758 (128) | — |
| 2026-12-09 | 0.0355 → 0.0358 (256) | 0.0828 → 0.0828 (257) | — |
| 2026-12-10 | 0.0390 → 0.0388 (384) | 0.0897 → 0.0897 (387) | — |
| 2026-12-11 | 0.0494 → 0.0494 (514) | 0.0947 → 0.0947 (520) | — |
| 2026-12-12 | 0.0494 → 0.0494 (514) | 0.0947 → 0.0947 (520) | — |
| 2026-12-13 | 0.0494 → 0.0494 (514) | 0.0947 → 0.0947 (520) | — |

Latest fit (2026-12-11): 1s: 904 rows, blend weight on historical 0.75; 5s: 387 rows, blend weight on historical 1; 10s: 0 rows, blend weight on historical 1.

## Register 52 (BASE-EMP-v1, BOE and CXL, ChatGPT spec)

Event: close at maturity strictly above the origin close. Neutral Brier 0.25. Interval score on log returns, P10-P90 (lower is better).

| Symbol | Horizon | Matured | Brier | vs 0.5 | Log loss | P10-P90 coverage | Interval score |
|---|---|---|---|---|---|---|---|
| BOE.AX | 5 | 2 | 0.2556 | worse | 0.7043 | 100.0% | 0.2308 |
| BOE.AX | 21 | 0 | — | — | — | — | — |
| BOE.AX | 63 | 0 | — | — | — | — | — |
| BOE.AX | 126 | 0 | — | — | — | — | — |
| CXL.AX | 5 | 2 | 0.1753 | better | 0.5424 | 100.0% | 0.2616 |
| CXL.AX | 21 | 0 | — | — | — | — | — |
| CXL.AX | 63 | 0 | — | — | — | — | — |
| CXL.AX | 126 | 0 | — | — | — | — | — |

52 register rows still open. Overlapping windows: matured rows are not independent.
