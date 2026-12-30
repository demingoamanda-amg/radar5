# Radar5 daily training (train-v2)

Updated 2026-12-30 14:44 UTC. Forward log: 10629 predictions, 7145 resolved; 6625 scored prospectively against the challengers.

Challengers are refitted every trading day on all resolved forward-log rows and frozen before outcomes are known. Brier: lower is better. The app, `MODEL_VERSION` and the adoption rule are not changed by this job.

Sets: core (7845 predictions), uranium (2784 predictions). Core is the frozen study universe; only core counts for eligibility.

## Prospective Brier, cumulative, core

| Horizon | Scored | Sessions | App (shown historical frequency) | Volatility model | Base rate (training average) | Challenger: blend | Challenger: logistic recalibration | Best |
|---|---|---|---|---|---|---|---|---|
| 1 | 1957 | 15 | 0.0451 | 0.0515 | 0.0700 | 0.0458 | 0.0458 | App (shown historical frequency) |
| 5 | 1922 | 15 | 0.0931 | 0.0974 | 0.1908 | 0.0930 | 0.0927 | Challenger: logistic recalibration |
| 10 | 1286 | 10 | 0.1117 | 0.1185 | 0.2449 | 0.1115 | 0.1116 | Challenger: blend |

## Prospective Brier, cumulative, uranium

| Horizon | Scored | Sessions | App (shown historical frequency) | Volatility model | Base rate (training average) | Challenger: blend | Challenger: logistic recalibration | Best |
|---|---|---|---|---|---|---|---|---|
| 1 | 837 | 12 | 0.0407 | 0.0415 | 0.0786 | 0.0404 | 0.0402 | Challenger: logistic recalibration |
| 5 | 509 | 8 | 0.0860 | 0.0885 | 0.1485 | 0.0862 | 0.0846 | Challenger: logistic recalibration |
| 10 | 114 | 3 | 0.1013 | 0.1124 | 0.2160 | 0.1032 | 0.1033 | App (shown historical frequency) |

Eligible for review (at least 20 sessions and 2000 scored rows, and at least 1% better Brier than the app): none yet.

## Trend, core (last 10 runs, Brier app → best challenger)

| Run | 1 session | 5 sessions | 10 sessions |
|---|---|---|---|
| 2026-12-17 | 0.0483 → 0.0487 (1014) | 0.0914 → 0.0914 (1034) | 0.1150 → 0.1150 (387) |
| 2026-12-18 | 0.0479 → 0.0483 (1139) | 0.0918 → 0.0918 (1160) | 0.1161 → 0.1161 (520) |
| 2026-12-21 | 0.0484 → 0.0486 (1265) | 0.0930 → 0.0927 (1286) | 0.1121 → 0.1121 (650) |
| 2026-12-22 | 0.0465 → 0.0468 (1402) | 0.0939 → 0.0935 (1411) | 0.1096 → 0.1096 (776) |
| 2026-12-23 | 0.0461 → 0.0466 (1539) | 0.0951 → 0.0946 (1534) | 0.1094 → 0.1094 (904) |
| 2026-12-24 | 0.0458 → 0.0463 (1678) | 0.0965 → 0.0961 (1659) | 0.1113 → 0.1113 (1034) |
| 2026-12-25 | 0.0458 → 0.0463 (1678) | 0.0965 → 0.0961 (1659) | 0.1113 → 0.1113 (1034) |
| 2026-12-28 | 0.0458 → 0.0463 (1678) | 0.0965 → 0.0961 (1659) | 0.1113 → 0.1113 (1034) |
| 2026-12-29 | 0.0450 → 0.0456 (1818) | 0.0957 → 0.0954 (1785) | 0.1129 → 0.1129 (1160) |
| 2026-12-30 | 0.0451 → 0.0458 (1957) | 0.0931 → 0.0927 (1922) | 0.1117 → 0.1115 (1286) |

Latest fit (2026-12-30): 1s: 3155 forward rows + 128481 backtest rows, blend weight on historical 0.75; 5s: 2270 forward rows + 127967 backtest rows, blend weight on historical 0.7; 10s: 1251 forward rows + 127319 backtest rows, blend weight on historical 0.65.

## Register 52 (BASE-EMP-v1, BOE and CXL, ChatGPT spec)

Event: close at maturity strictly above the origin close. Neutral Brier 0.25. Interval score on log returns, P10-P90 (lower is better).

| Symbol | Horizon | Matured | Brier | vs 0.5 | Log loss | P10-P90 coverage | Interval score |
|---|---|---|---|---|---|---|---|
| BOE.AX | 5 | 13 | 0.2521 | worse | 0.6974 | 100.0% | 0.2295 |
| BOE.AX | 21 | 0 | — | — | — | — | — |
| BOE.AX | 63 | 0 | — | — | — | — | — |
| BOE.AX | 126 | 0 | — | — | — | — | — |
| CXL.AX | 5 | 13 | 0.2380 | better | 0.6690 | 100.0% | 0.2614 |
| CXL.AX | 21 | 0 | — | — | — | — | — |
| CXL.AX | 63 | 0 | — | — | — | — | — |
| CXL.AX | 126 | 0 | — | — | — | — | — |

118 register rows still open. Overlapping windows: matured rows are not independent.
