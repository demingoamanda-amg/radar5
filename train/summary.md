# Radar5 daily training (train-v2)

Updated 2026-12-15 08:49 UTC. Forward log: 4710 predictions, 2269 resolved; 1749 scored prospectively against the challengers.

Challengers are refitted every trading day on all resolved forward-log rows and frozen before outcomes are known. Brier: lower is better. The app, `MODEL_VERSION` and the adoption rule are not changed by this job.

Sets: core (4233 predictions), uranium (477 predictions). Core is the frozen study universe; only core counts for eligibility.

## Prospective Brier, cumulative, core

| Horizon | Scored | Sessions | App (shown historical frequency) | Volatility model | Base rate (training average) | Challenger: blend | Challenger: logistic recalibration | Best |
|---|---|---|---|---|---|---|---|---|
| 1 | 766 | 6 | 0.0492 | 0.0538 | 0.0766 | 0.0496 | 0.0513 | App (shown historical frequency) |
| 5 | 776 | 6 | 0.0913 | 0.0952 | 0.2500 | 0.0913 | 0.0913 | App (shown historical frequency) |
| 10 | 128 | 1 | 0.1124 | 0.1251 | 0.2500 | 0.1124 | 0.1124 | App (shown historical frequency) |

## Prospective Brier, cumulative, uranium

| Horizon | Scored | Sessions | App (shown historical frequency) | Volatility model | Base rate (training average) | Challenger: blend | Challenger: logistic recalibration | Best |
|---|---|---|---|---|---|---|---|---|
| 1 | 79 | 2 | 0.0320 | 0.0324 | 0.0385 | 0.0319 | 0.0347 | Challenger: blend |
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
| 2026-12-14 | 0.0495 → 0.0497 (640) | 0.0930 → 0.0930 (650) | — |
| 2026-12-15 | 0.0492 → 0.0496 (766) | 0.0913 → 0.0913 (776) | 0.1124 → 0.1124 (128) |

Latest fit (2026-12-15): 1s: 1220 forward rows + 128481 backtest rows, blend weight on historical 0.75; 5s: 650 forward rows + 127967 backtest rows, blend weight on historical 0.7; 10s: 0 forward rows + 127319 backtest rows, blend weight on historical 0.65.

## Register 52 (BASE-EMP-v1, BOE and CXL, ChatGPT spec)

Event: close at maturity strictly above the origin close. Neutral Brier 0.25. Interval score on log returns, P10-P90 (lower is better).

| Symbol | Horizon | Matured | Brier | vs 0.5 | Log loss | P10-P90 coverage | Interval score |
|---|---|---|---|---|---|---|---|
| BOE.AX | 5 | 4 | 0.2550 | worse | 0.7031 | 100.0% | 0.2304 |
| BOE.AX | 21 | 0 | — | — | — | — | — |
| BOE.AX | 63 | 0 | — | — | — | — | — |
| BOE.AX | 126 | 0 | — | — | — | — | — |
| CXL.AX | 5 | 4 | 0.1747 | better | 0.5412 | 100.0% | 0.2615 |
| CXL.AX | 21 | 0 | — | — | — | — | — |
| CXL.AX | 63 | 0 | — | — | — | — | — |
| CXL.AX | 126 | 0 | — | — | — | — | — |

64 register rows still open. Overlapping windows: matured rows are not independent.
