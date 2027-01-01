# Walk-forward backtest

Generated 2027-01-01 08:42 UTC. 32 stocks, 383,905 past predictions rebuilt (stock x day x level x horizon). Test years: 2023, 2024, 2025, 2026; each one is scored with candidates fitted only on earlier years.

Brier score: lower is better. "vs app" is the change in Brier against what the app shows today, with a 95% interval bootstrapped over stocks. A candidate is adopted only if it beats the app in every test year, the whole interval is below zero and it cuts the Brier score by at least 1%.

## 1 session

| Method | Cases | Avg predicted | Happened | Brier | Brier 2023 | Brier 2024 | Brier 2025 | Brier 2026 | vs app (95% CI) | Adopt |
|---|---|---|---|---|---|---|---|---|---|---|
| App today (historical frequency) | 96,340 | 8.1% | 8.4% | 0.0493 | — | 0.0489 | 0.0497 | 0.0493 | — | — |
| Volatility model only | 96,340 | 9.7% | 8.4% | 0.0517 | — | 0.0509 | 0.0525 | 0.0517 | 0.0024 (0.0017 to 0.0032) | no |
| Blend of both (weight fitted on past) | 96,340 | 8.4% | 8.4% | 0.0490 | — | 0.0486 | 0.0494 | 0.0490 | -0.0003 (-0.0004 to -0.0002) | no |
| Recalibrated (logistic on both + trend) | 96,340 | 7.8% | 8.4% | 0.0491 | — | 0.0488 | 0.0494 | 0.0492 | -0.0002 (-0.0004 to -0.0000) | no |
| Pooled across all stocks (distance in vol units, direction, trend) | 96,340 | 8.0% | 8.4% | 0.0508 | — | 0.0509 | 0.0506 | 0.0508 | 0.0015 (0.0010 to 0.0020) | no |
| Blend of own history and pooled (weight fitted on past) | 96,340 | 8.0% | 8.4% | 0.0492 | — | 0.0490 | 0.0493 | 0.0492 | -0.0001 (-0.0003 to 0.0001) | no |

Calibration of the app today:

| Shown | Cases | Avg shown | Happened |
|---|---|---|---|
| 0-10% | 76,674 | 1.2% | 1.3% |
| 10-20% | 5,789 | 14.4% | 15.1% |
| 20-30% | 3,623 | 24.8% | 26.7% |
| 30-40% | 2,893 | 34.8% | 35.8% |
| 40-50% | 2,399 | 44.8% | 46.6% |
| 50-60% | 2,229 | 54.9% | 54.4% |
| 60-70% | 1,814 | 64.9% | 67.9% |
| 70-80% | 870 | 73.5% | 72.9% |
| 80-90% | 49 | 81.9% | 77.6% |

App by daily trend and level direction (trend = price and 20-session average vs 50-session average, as in the app):

| Trend | Level | Cases | Avg shown | Happened | Gap | Brier |
|---|---|---|---|---|---|---|
| up | above | 11,025 | 15.2% | 16.0% | 0.8 pts | 0.0930 |
| up | below | 26,489 | 3.9% | 3.8% | -0.1 pts | 0.0244 |
| flat | above | 9,382 | 12.2% | 12.3% | 0.2 pts | 0.0679 |
| flat | below | 9,181 | 12.6% | 13.6% | 1.0 pts | 0.0739 |
| down | above | 28,268 | 4.0% | 4.1% | 0.1 pts | 0.0262 |
| down | below | 11,995 | 13.8% | 14.7% | 0.8 pts | 0.0852 |

## 5 sessions

| Method | Cases | Avg predicted | Happened | Brier | Brier 2023 | Brier 2024 | Brier 2025 | Brier 2026 | vs app (95% CI) | Adopt |
|---|---|---|---|---|---|---|---|---|---|---|
| App today (historical frequency) | 95,784 | 20.0% | 20.8% | 0.1023 | — | 0.1012 | 0.1033 | 0.1025 | — | — |
| Volatility model only | 95,784 | 22.9% | 20.8% | 0.1058 | — | 0.1045 | 0.1070 | 0.1057 | 0.0034 (0.0016 to 0.0054) | no |
| Blend of both (weight fitted on past) | 95,784 | 20.9% | 20.8% | 0.1017 | — | 0.1008 | 0.1026 | 0.1017 | -0.0006 (-0.0011 to -0.0001) | no |
| Recalibrated (logistic on both + trend) | 95,784 | 19.8% | 20.8% | 0.1019 | — | 0.1012 | 0.1021 | 0.1024 | -0.0004 (-0.0010 to 0.0001) | no |
| Pooled across all stocks (distance in vol units, direction, trend) | 95,784 | 20.6% | 20.8% | 0.1049 | — | 0.1038 | 0.1055 | 0.1055 | 0.0026 (0.0013 to 0.0040) | no |
| Blend of own history and pooled (weight fitted on past) | 95,784 | 20.2% | 20.8% | 0.1019 | — | 0.1010 | 0.1026 | 0.1022 | -0.0004 (-0.0009 to 0.0000) | no |

Calibration of the app today:

| Shown | Cases | Avg shown | Happened |
|---|---|---|---|
| 0-10% | 52,086 | 2.2% | 2.8% |
| 10-20% | 10,899 | 14.4% | 16.4% |
| 20-30% | 7,249 | 24.6% | 27.1% |
| 30-40% | 5,591 | 34.7% | 35.6% |
| 40-50% | 4,544 | 44.7% | 45.6% |
| 50-60% | 4,122 | 54.9% | 54.8% |
| 60-70% | 4,018 | 64.9% | 66.2% |
| 70-80% | 3,879 | 74.9% | 75.3% |
| 80-90% | 3,201 | 84.2% | 83.0% |
| 90-100% | 195 | 91.1% | 89.7% |

App by daily trend and level direction (trend = price and 20-session average vs 50-session average, as in the app):

| Trend | Level | Cases | Avg shown | Happened | Gap | Brier |
|---|---|---|---|---|---|---|
| up | above | 10,919 | 35.4% | 37.2% | 1.8 pts | 0.1672 |
| up | below | 26,293 | 11.2% | 11.7% | 0.5 pts | 0.0672 |
| flat | above | 9,346 | 26.7% | 26.8% | 0.1 pts | 0.1182 |
| flat | below | 9,141 | 26.9% | 28.4% | 1.5 pts | 0.1216 |
| down | above | 28,144 | 12.2% | 12.4% | 0.2 pts | 0.0751 |
| down | below | 11,941 | 33.0% | 35.3% | 2.4 pts | 0.1574 |

## 10 sessions

| Method | Cases | Avg predicted | Happened | Brier | Brier 2023 | Brier 2024 | Brier 2025 | Brier 2026 | vs app (95% CI) | Adopt |
|---|---|---|---|---|---|---|---|---|---|---|
| App today (historical frequency) | 95,136 | 27.9% | 29.4% | 0.1331 | — | 0.1312 | 0.1337 | 0.1345 | — | — |
| Volatility model only | 95,136 | 31.4% | 29.4% | 0.1365 | — | 0.1355 | 0.1378 | 0.1361 | 0.0033 (0.0012 to 0.0058) | no |
| Blend of both (weight fitted on past) | 95,136 | 29.2% | 29.4% | 0.1322 | — | 0.1310 | 0.1327 | 0.1327 | -0.0010 (-0.0018 to -0.0002) | no |
| Recalibrated (logistic on both + trend) | 95,136 | 27.8% | 29.4% | 0.1327 | — | 0.1319 | 0.1322 | 0.1340 | -0.0005 (-0.0013 to 0.0004) | no |
| Pooled across all stocks (distance in vol units, direction, trend) | 95,136 | 29.1% | 29.4% | 0.1365 | — | 0.1355 | 0.1367 | 0.1373 | 0.0033 (0.0013 to 0.0055) | no |
| Blend of own history and pooled (weight fitted on past) | 95,136 | 28.4% | 29.4% | 0.1325 | — | 0.1313 | 0.1328 | 0.1336 | -0.0006 (-0.0014 to 0.0002) | no |

Calibration of the app today:

| Shown | Cases | Avg shown | Happened |
|---|---|---|---|
| 0-10% | 38,293 | 2.8% | 4.3% |
| 10-20% | 11,584 | 14.7% | 17.9% |
| 20-30% | 8,946 | 24.7% | 26.9% |
| 30-40% | 7,169 | 34.8% | 38.6% |
| 40-50% | 6,336 | 44.8% | 46.6% |
| 50-60% | 5,611 | 54.9% | 55.3% |
| 60-70% | 5,327 | 64.9% | 64.9% |
| 70-80% | 5,274 | 75.0% | 74.7% |
| 80-90% | 5,273 | 84.9% | 83.9% |
| 90-100% | 1,323 | 91.8% | 90.9% |

App by daily trend and level direction (trend = price and 20-session average vs 50-session average, as in the app):

| Trend | Level | Cases | Avg shown | Happened | Gap | Brier |
|---|---|---|---|---|---|---|
| up | above | 10,822 | 47.1% | 49.0% | 1.9 pts | 0.1922 |
| up | below | 26,117 | 17.0% | 18.4% | 1.4 pts | 0.1006 |
| flat | above | 9,273 | 35.7% | 35.9% | 0.1 pts | 0.1436 |
| flat | below | 9,063 | 35.3% | 38.2% | 2.9 pts | 0.1507 |
| down | above | 27,981 | 18.8% | 19.6% | 0.8 pts | 0.1100 |
| down | below | 11,880 | 43.9% | 47.0% | 3.1 pts | 0.1838 |

## Caveats

- The universe was chosen in Nov 2026 from stocks that are liquid and under 2 AUD today (selection bias: stocks that went to zero or were delisted are missing).
- Levels, outcomes and returns use Yahoo daily bars; intraday order of high and low is unknown.
- Predictions on the same day across stocks are correlated, so the real amount of independent evidence is smaller than the case counts suggest.
