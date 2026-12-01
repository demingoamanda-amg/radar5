# Walk-forward backtest

Generated 2026-12-01 21:58 UTC. 32 stocks, 383,645 past predictions rebuilt (stock x day x level x horizon). Test years: 2023, 2024, 2025, 2026; each one is scored with candidates fitted only on earlier years.

Brier score: lower is better. "vs app" is the change in Brier against what the app shows today, with a 95% interval bootstrapped over stocks. A candidate is adopted only if it beats the app in every test year, the whole interval is below zero and it cuts the Brier score by at least 1%.

## 1 session

| Method | Cases | Avg predicted | Happened | Brier | Brier 2023 | Brier 2024 | Brier 2025 | Brier 2026 | vs app (95% CI) | Adopt |
|---|---|---|---|---|---|---|---|---|---|---|
| App today (historical frequency) | 125,567 | 8.4% | 8.4% | 0.0502 | 0.0526 | 0.0489 | 0.0497 | 0.0496 | — | — |
| Volatility model only | 125,567 | 9.7% | 8.4% | 0.0527 | 0.0555 | 0.0509 | 0.0525 | 0.0519 | 0.0025 (0.0017 to 0.0032) | no |
| Blend of both (weight fitted on past) | 125,567 | 8.7% | 8.4% | 0.0499 | 0.0524 | 0.0486 | 0.0494 | 0.0492 | -0.0003 (-0.0004 to -0.0002) | no |
| Recalibrated (logistic on both + trend) | 125,567 | 7.9% | 8.4% | 0.0500 | 0.0524 | 0.0488 | 0.0494 | 0.0494 | -0.0002 (-0.0004 to 0.0000) | no |
| Pooled across all stocks (distance in vol units, direction, trend) | 125,567 | 7.5% | 8.4% | 0.0534 | 0.0611 | 0.0508 | 0.0506 | 0.0510 | 0.0032 (0.0026 to 0.0038) | no |
| Blend of own history and pooled (weight fitted on past) | 125,567 | 8.1% | 8.4% | 0.0501 | 0.0526 | 0.0490 | 0.0493 | 0.0495 | -0.0001 (-0.0003 to 0.0001) | no |

Calibration of the app today:

| Shown | Cases | Avg shown | Happened |
|---|---|---|---|
| 0-10% | 98,716 | 1.2% | 1.2% |
| 10-20% | 7,985 | 14.4% | 14.6% |
| 20-30% | 4,983 | 24.8% | 25.4% |
| 30-40% | 3,983 | 34.8% | 34.7% |
| 40-50% | 3,370 | 44.8% | 45.7% |
| 50-60% | 2,914 | 54.8% | 52.8% |
| 60-70% | 2,473 | 64.9% | 66.2% |
| 70-80% | 1,079 | 73.5% | 71.7% |
| 80-90% | 64 | 82.2% | 79.7% |

App by daily trend and level direction (trend = price and 20-session average vs 50-session average, as in the app):

| Trend | Level | Cases | Avg shown | Happened | Gap | Brier |
|---|---|---|---|---|---|---|
| up | above | 14,185 | 15.2% | 15.3% | 0.1 pts | 0.0911 |
| up | below | 34,077 | 4.2% | 4.0% | -0.2 pts | 0.0255 |
| flat | above | 12,442 | 12.4% | 12.0% | -0.4 pts | 0.0688 |
| flat | below | 12,105 | 13.0% | 13.7% | 0.7 pts | 0.0743 |
| down | above | 37,005 | 4.2% | 4.2% | -0.1 pts | 0.0275 |
| down | below | 15,753 | 14.3% | 14.7% | 0.4 pts | 0.0869 |

## 5 sessions

| Method | Cases | Avg predicted | Happened | Brier | Brier 2023 | Brier 2024 | Brier 2025 | Brier 2026 | vs app (95% CI) | Adopt |
|---|---|---|---|---|---|---|---|---|---|---|
| App today (historical frequency) | 125,051 | 20.7% | 21.0% | 0.1035 | 0.1061 | 0.1012 | 0.1033 | 0.1033 | — | — |
| Volatility model only | 125,051 | 23.1% | 21.0% | 0.1065 | 0.1080 | 0.1045 | 0.1070 | 0.1064 | 0.0030 (0.0014 to 0.0046) | no |
| Blend of both (weight fitted on past) | 125,051 | 21.6% | 21.0% | 0.1029 | 0.1057 | 0.1009 | 0.1026 | 0.1024 | -0.0006 (-0.0011 to -0.0000) | no |
| Recalibrated (logistic on both + trend) | 125,051 | 20.7% | 21.0% | 0.1040 | 0.1095 | 0.1013 | 0.1022 | 0.1031 | 0.0006 (-0.0003 to 0.0014) | no |
| Pooled across all stocks (distance in vol units, direction, trend) | 125,051 | 21.0% | 21.0% | 0.1088 | 0.1194 | 0.1039 | 0.1055 | 0.1063 | 0.0054 (0.0041 to 0.0066) | no |
| Blend of own history and pooled (weight fitted on past) | 125,051 | 20.8% | 21.0% | 0.1037 | 0.1083 | 0.1010 | 0.1026 | 0.1030 | 0.0003 (-0.0003 to 0.0007) | no |

Calibration of the app today:

| Shown | Cases | Avg shown | Happened |
|---|---|---|---|
| 0-10% | 65,757 | 2.3% | 2.7% |
| 10-20% | 14,727 | 14.4% | 15.5% |
| 20-30% | 9,789 | 24.7% | 25.5% |
| 30-40% | 7,518 | 34.7% | 34.3% |
| 40-50% | 6,373 | 44.7% | 44.4% |
| 50-60% | 5,559 | 54.8% | 54.3% |
| 60-70% | 5,524 | 64.9% | 65.4% |
| 70-80% | 5,335 | 74.9% | 74.7% |
| 80-90% | 4,227 | 84.3% | 82.8% |
| 90-100% | 242 | 91.2% | 87.6% |

App by daily trend and level direction (trend = price and 20-session average vs 50-session average, as in the app):

| Trend | Level | Cases | Avg shown | Happened | Gap | Brier |
|---|---|---|---|---|---|---|
| up | above | 14,165 | 35.4% | 36.0% | 0.6 pts | 0.1659 |
| up | below | 34,041 | 12.0% | 12.1% | 0.1 pts | 0.0677 |
| flat | above | 12,402 | 27.1% | 26.5% | -0.6 pts | 0.1189 |
| flat | below | 12,072 | 27.8% | 28.9% | 1.1 pts | 0.1208 |
| down | above | 36,732 | 12.9% | 12.9% | 0.0 pts | 0.0783 |
| down | below | 15,639 | 34.3% | 35.4% | 1.2 pts | 0.1584 |

## 10 sessions

| Method | Cases | Avg predicted | Happened | Brier | Brier 2023 | Brier 2024 | Brier 2025 | Brier 2026 | vs app (95% CI) | Adopt |
|---|---|---|---|---|---|---|---|---|---|---|
| App today (historical frequency) | 92,585 | 27.9% | 29.5% | 0.1334 | — | 0.1312 | 0.1337 | 0.1355 | — | — |
| Volatility model only | 92,585 | 31.4% | 29.5% | 0.1367 | — | 0.1355 | 0.1378 | 0.1367 | 0.0032 (0.0011 to 0.0057) | no |
| Blend of both (weight fitted on past) | 92,585 | 29.3% | 29.5% | 0.1325 | — | 0.1312 | 0.1327 | 0.1336 | -0.0010 (-0.0017 to -0.0002) | no |
| Recalibrated (logistic on both + trend) | 92,585 | 28.0% | 29.5% | 0.1330 | — | 0.1320 | 0.1323 | 0.1348 | -0.0005 (-0.0014 to 0.0004) | no |
| Pooled across all stocks (distance in vol units, direction, trend) | 92,585 | 29.1% | 29.5% | 0.1368 | — | 0.1357 | 0.1368 | 0.1380 | 0.0034 (0.0013 to 0.0056) | no |
| Blend of own history and pooled (weight fitted on past) | 92,585 | 28.4% | 29.5% | 0.1330 | — | 0.1317 | 0.1329 | 0.1345 | -0.0005 (-0.0014 to 0.0004) | no |

Calibration of the app today:

| Shown | Cases | Avg shown | Happened |
|---|---|---|---|
| 0-10% | 37,285 | 2.8% | 4.3% |
| 10-20% | 11,221 | 14.7% | 18.0% |
| 20-30% | 8,683 | 24.7% | 27.1% |
| 30-40% | 6,993 | 34.8% | 38.7% |
| 40-50% | 6,196 | 44.8% | 46.7% |
| 50-60% | 5,456 | 54.9% | 55.2% |
| 60-70% | 5,193 | 64.9% | 64.9% |
| 70-80% | 5,153 | 75.0% | 74.9% |
| 80-90% | 5,115 | 85.0% | 84.0% |
| 90-100% | 1,290 | 91.8% | 90.9% |

App by daily trend and level direction (trend = price and 20-session average vs 50-session average, as in the app):

| Trend | Level | Cases | Avg shown | Happened | Gap | Brier |
|---|---|---|---|---|---|---|
| up | above | 10,690 | 47.1% | 49.0% | 1.9 pts | 0.1918 |
| up | below | 25,863 | 16.9% | 18.5% | 1.5 pts | 0.1008 |
| flat | above | 9,035 | 35.7% | 35.8% | 0.1 pts | 0.1431 |
| flat | below | 8,817 | 35.3% | 38.4% | 3.2 pts | 0.1519 |
| down | above | 26,771 | 18.9% | 19.5% | 0.6 pts | 0.1106 |
| down | below | 11,409 | 43.8% | 47.5% | 3.7 pts | 0.1844 |

## Caveats

- The universe was chosen in Nov 2026 from stocks that are liquid and under 2 AUD today (selection bias: stocks that went to zero or were delisted are missing).
- Levels, outcomes and returns use Yahoo daily bars; intraday order of high and low is unknown.
- Predictions on the same day across stocks are correlated, so the real amount of independent evidence is smaller than the case counts suggest.
