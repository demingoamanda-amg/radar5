# Radar5 daily training (train-v2)

Updated 2027-01-02 02:52 UTC. Forward log: 11517 predictions, 7973 resolved; 7320 scored prospectively against the challengers.

Challengers are refitted every trading day on all resolved forward-log rows and frozen before outcomes are known. Brier: lower is better. The app, `MODEL_VERSION` and the adoption rule are not changed by this job.

Sets: core (8256 predictions), uranium (3261 predictions). Core is the frozen study universe; only core counts for eligibility.

## Prospective Brier, cumulative, core

| Horizon | Scored | Sessions | App (shown historical frequency) | Volatility model | Base rate (training average) | Challenger: blend | Challenger: logistic recalibration | Best |
|---|---|---|---|---|---|---|---|---|
| 1 | 2095 | 16 | 0.0454 | 0.0508 | 0.0714 | 0.0459 | 0.0458 | App (shown historical frequency) |
| 5 | 2059 | 16 | 0.0913 | 0.0959 | 0.1875 | 0.0913 | 0.0907 | Challenger: logistic recalibration |
| 10 | 1411 | 11 | 0.1112 | 0.1176 | 0.2405 | 0.1109 | 0.1109 | Challenger: logistic recalibration |

## Prospective Brier, cumulative, uranium

| Horizon | Scored | Sessions | App (shown historical frequency) | Volatility model | Base rate (training average) | Challenger: blend | Challenger: logistic recalibration | Best |
|---|---|---|---|---|---|---|---|---|
| 1 | 863 | 13 | 0.0404 | 0.0417 | 0.0765 | 0.0403 | 0.0398 | Challenger: logistic recalibration |
| 5 | 642 | 9 | 0.0807 | 0.0822 | 0.1449 | 0.0806 | 0.0783 | Challenger: logistic recalibration |
| 10 | 250 | 4 | 0.1110 | 0.1230 | 0.1918 | 0.1141 | 0.1142 | App (shown historical frequency) |

Eligible for review (at least 20 sessions and 2000 scored rows, and at least 1% better Brier than the app): none yet.

## Trend, core (last 10 runs, Brier app → best challenger)

| Run | 1 session | 5 sessions | 10 sessions |
|---|---|---|---|
| 2026-12-22 | 0.0465 → 0.0468 (1402) | 0.0939 → 0.0935 (1411) | 0.1096 → 0.1096 (776) |
| 2026-12-23 | 0.0461 → 0.0466 (1539) | 0.0951 → 0.0946 (1534) | 0.1094 → 0.1094 (904) |
| 2026-12-24 | 0.0458 → 0.0463 (1678) | 0.0965 → 0.0961 (1659) | 0.1113 → 0.1113 (1034) |
| 2026-12-25 | 0.0458 → 0.0463 (1678) | 0.0965 → 0.0961 (1659) | 0.1113 → 0.1113 (1034) |
| 2026-12-28 | 0.0458 → 0.0463 (1678) | 0.0965 → 0.0961 (1659) | 0.1113 → 0.1113 (1034) |
| 2026-12-29 | 0.0450 → 0.0456 (1818) | 0.0957 → 0.0954 (1785) | 0.1129 → 0.1129 (1160) |
| 2026-12-30 | 0.0451 → 0.0458 (1957) | 0.0931 → 0.0927 (1922) | 0.1117 → 0.1115 (1286) |
| 2026-12-31 | 0.0454 → 0.0458 (2095) | 0.0913 → 0.0907 (2059) | 0.1112 → 0.1109 (1411) |
| 2027-01-01 | 0.0454 → 0.0458 (2095) | 0.0913 → 0.0907 (2059) | 0.1112 → 0.1109 (1411) |
| 2027-01-02 | 0.0454 → 0.0458 (2095) | 0.0913 → 0.0907 (2059) | 0.1112 → 0.1109 (1411) |

Latest fit (2026-12-31): 1s: 3379 forward rows + 0 backtest rows, blend weight on historical 1; 5s: 2484 forward rows + 0 backtest rows, blend weight on historical 0.8; 10s: 1455 forward rows + 0 backtest rows, blend weight on historical 0.9.

## Register 52 (BASE-EMP-v1, BOE and CXL, ChatGPT spec)

Event: close at maturity strictly above the origin close. Neutral Brier 0.25. Interval score on log returns, P10-P90 (lower is better).

| Symbol | Horizon | Matured | Brier | vs 0.5 | Log loss | P10-P90 coverage | Interval score |
|---|---|---|---|---|---|---|---|
| BOE.AX | 5 | 14 | 0.2520 | worse | 0.6972 | 100.0% | 0.2294 |
| BOE.AX | 21 | 1 | 0.2819 | worse | 0.7571 | 100.0% | 0.4416 |
| BOE.AX | 63 | 0 | — | — | — | — | — |
| BOE.AX | 126 | 0 | — | — | — | — | — |
| CXL.AX | 5 | 14 | 0.2453 | better | 0.6837 | 100.0% | 0.2614 |
| CXL.AX | 21 | 1 | 0.1340 | better | 0.4558 | 100.0% | 0.5721 |
| CXL.AX | 63 | 0 | — | — | — | — | — |
| CXL.AX | 126 | 0 | — | — | — | — | — |

122 register rows still open. Overlapping windows: matured rows are not independent.
