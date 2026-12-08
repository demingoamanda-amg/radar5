# Radar5 daily training (train-v1)

Updated 2026-12-08 08:10 UTC. Forward log: 2328 predictions, 778 resolved; 258 scored prospectively against the challengers.

Challengers are refitted every trading day on all resolved forward-log rows and frozen before outcomes are known. Brier: lower is better. The app, `MODEL_VERSION` and the adoption rule are not changed by this job.

## Prospective Brier, cumulative

| Horizon | Scored | Sessions | App (shown historical frequency) | Volatility model | Base rate (training average) | Challenger: blend | Challenger: logistic recalibration | Best |
|---|---|---|---|---|---|---|---|---|
| 1 | 130 | 1 | 0.0373 | 0.0405 | 0.0582 | 0.0379 | 0.0402 | App (shown historical frequency) |
| 5 | 128 | 1 | 0.0758 | 0.0847 | 0.2500 | 0.0758 | 0.0758 | App (shown historical frequency) |
| 10 | 0 | 0 | — | — | — | — | — | — |

Eligible for review (at least 20 sessions and 2000 scored rows, and at least 1% better Brier than the app): none yet.

## Trend (last 10 runs, Brier app → best challenger)

| Run | 1 session | 5 sessions | 10 sessions |
|---|---|---|---|
| 2026-12-07 | — | — | — |
| 2026-12-08 | 0.0373 → 0.0379 (130) | 0.0758 → 0.0758 (128) | — |

Latest fit (2026-12-08): 1s: 520 rows, blend weight on historical 0.85; 5s: 0 rows, blend weight on historical 1; 10s: 0 rows, blend weight on historical 1.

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

30 register rows still open. Overlapping windows: matured rows are not independent.
