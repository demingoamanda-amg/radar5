# Radar5 daily training (train-v1)

Updated 2026-12-09 08:50 UTC. Forward log: 2712 predictions, 1033 resolved; 513 scored prospectively against the challengers.

Challengers are refitted every trading day on all resolved forward-log rows and frozen before outcomes are known. Brier: lower is better. The app, `MODEL_VERSION` and the adoption rule are not changed by this job.

## Prospective Brier, cumulative

| Horizon | Scored | Sessions | App (shown historical frequency) | Volatility model | Base rate (training average) | Challenger: blend | Challenger: logistic recalibration | Best |
|---|---|---|---|---|---|---|---|---|
| 1 | 256 | 2 | 0.0355 | 0.0385 | 0.0623 | 0.0358 | 0.0378 | App (shown historical frequency) |
| 5 | 257 | 2 | 0.0828 | 0.0895 | 0.2500 | 0.0828 | 0.0828 | App (shown historical frequency) |
| 10 | 0 | 0 | — | — | — | — | — | — |

Eligible for review (at least 20 sessions and 2000 scored rows, and at least 1% better Brier than the app): none yet.

## Trend (last 10 runs, Brier app → best challenger)

| Run | 1 session | 5 sessions | 10 sessions |
|---|---|---|---|
| 2026-12-07 | — | — | — |
| 2026-12-08 | 0.0373 → 0.0379 (130) | 0.0758 → 0.0758 (128) | — |
| 2026-12-09 | 0.0355 → 0.0358 (256) | 0.0828 → 0.0828 (257) | — |

Latest fit (2026-12-09): 1s: 650 rows, blend weight on historical 0.85; 5s: 128 rows, blend weight on historical 1; 10s: 0 rows, blend weight on historical 1.

## Register 52 (BASE-EMP-v1, BOE and CXL, ChatGPT spec)

Event: close at maturity strictly above the origin close. Neutral Brier 0.25. Interval score on log returns, P10-P90 (lower is better).

| Symbol | Horizon | Matured | Brier | vs 0.5 | Log loss | P10-P90 coverage | Interval score |
|---|---|---|---|---|---|---|---|
| BOE.AX | 5 | 1 | 0.2560 | worse | 0.7051 | 100.0% | 0.2310 |
| BOE.AX | 21 | 0 | — | — | — | — | — |
| BOE.AX | 63 | 0 | — | — | — | — | — |
| BOE.AX | 126 | 0 | — | — | — | — | — |
| CXL.AX | 5 | 1 | 0.1759 | better | 0.5437 | 100.0% | 0.2616 |
| CXL.AX | 21 | 0 | — | — | — | — | — |
| CXL.AX | 63 | 0 | — | — | — | — | — |
| CXL.AX | 126 | 0 | — | — | — | — | — |

38 register rows still open. Overlapping windows: matured rows are not independent.
