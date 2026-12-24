# Radar5 daily training (train-v2)

Updated 2026-12-24 23:13 UTC. Forward log: 9360 predictions, 5962 resolved; 5442 scored prospectively against the challengers.

Challengers are refitted every trading day on all resolved forward-log rows and frozen before outcomes are known. Brier: lower is better. The app, `MODEL_VERSION` and the adoption rule are not changed by this job.

Sets: core (7014 predictions), uranium (2346 predictions). Core is the frozen study universe; only core counts for eligibility.

## Prospective Brier, cumulative, core

| Horizon | Scored | Sessions | App (shown historical frequency) | Volatility model | Base rate (training average) | Challenger: blend | Challenger: logistic recalibration | Best |
|---|---|---|---|---|---|---|---|---|
| 1 | 1678 | 13 | 0.0458 | 0.0511 | 0.0720 | 0.0463 | 0.0465 | App (shown historical frequency) |
| 5 | 1659 | 13 | 0.0965 | 0.0994 | 0.2001 | 0.0961 | 0.0964 | Challenger: blend |
| 10 | 1034 | 8 | 0.1113 | 0.1201 | 0.2500 | 0.1113 | 0.1113 | App (shown historical frequency) |

## Prospective Brier, cumulative, uranium

| Horizon | Scored | Sessions | App (shown historical frequency) | Volatility model | Base rate (training average) | Challenger: blend | Challenger: logistic recalibration | Best |
|---|---|---|---|---|---|---|---|---|
| 1 | 693 | 9 | 0.0372 | 0.0369 | 0.0755 | 0.0367 | 0.0362 | Challenger: logistic recalibration |
| 5 | 378 | 5 | 0.0816 | 0.0852 | 0.1494 | 0.0821 | 0.0812 | Challenger: logistic recalibration |
| 10 | 0 | 0 | — | — | — | — | — | — |

Eligible for review (at least 20 sessions and 2000 scored rows, and at least 1% better Brier than the app): none yet.

## Trend, core (last 10 runs, Brier app → best challenger)

| Run | 1 session | 5 sessions | 10 sessions |
|---|---|---|---|
| 2026-12-13 | 0.0494 → 0.0494 (514) | 0.0947 → 0.0947 (520) | — |
| 2026-12-14 | 0.0495 → 0.0497 (640) | 0.0930 → 0.0930 (650) | — |
| 2026-12-15 | 0.0492 → 0.0496 (766) | 0.0913 → 0.0913 (776) | 0.1124 → 0.1124 (128) |
| 2026-12-16 | 0.0508 → 0.0511 (891) | 0.0896 → 0.0896 (904) | 0.1100 → 0.1100 (257) |
| 2026-12-17 | 0.0483 → 0.0487 (1014) | 0.0914 → 0.0914 (1034) | 0.1150 → 0.1150 (387) |
| 2026-12-18 | 0.0479 → 0.0483 (1139) | 0.0918 → 0.0918 (1160) | 0.1161 → 0.1161 (520) |
| 2026-12-21 | 0.0484 → 0.0486 (1265) | 0.0930 → 0.0927 (1286) | 0.1121 → 0.1121 (650) |
| 2026-12-22 | 0.0465 → 0.0468 (1402) | 0.0939 → 0.0935 (1411) | 0.1096 → 0.1096 (776) |
| 2026-12-23 | 0.0461 → 0.0466 (1539) | 0.0951 → 0.0946 (1534) | 0.1094 → 0.1094 (904) |
| 2026-12-24 | 0.0458 → 0.0463 (1678) | 0.0965 → 0.0961 (1659) | 0.1113 → 0.1113 (1034) |

Latest fit (2026-12-24): 1s: 2671 forward rows + 128481 backtest rows, blend weight on historical 0.75; 5s: 1834 forward rows + 127967 backtest rows, blend weight on historical 0.7; 10s: 904 forward rows + 127319 backtest rows, blend weight on historical 0.65.

## Register 52 (BASE-EMP-v1, BOE and CXL, ChatGPT spec)

Event: close at maturity strictly above the origin close. Neutral Brier 0.25. Interval score on log returns, P10-P90 (lower is better).

| Symbol | Horizon | Matured | Brier | vs 0.5 | Log loss | P10-P90 coverage | Interval score |
|---|---|---|---|---|---|---|---|
| BOE.AX | 5 | 11 | 0.2525 | worse | 0.6982 | 100.0% | 0.2296 |
| BOE.AX | 21 | 0 | — | — | — | — | — |
| BOE.AX | 63 | 0 | — | — | — | — | — |
| BOE.AX | 126 | 0 | — | — | — | — | — |
| CXL.AX | 5 | 11 | 0.2346 | better | 0.6621 | 100.0% | 0.2614 |
| CXL.AX | 21 | 0 | — | — | — | — | — |
| CXL.AX | 63 | 0 | — | — | — | — | — |
| CXL.AX | 126 | 0 | — | — | — | — | — |

106 register rows still open. Overlapping windows: matured rows are not independent.
