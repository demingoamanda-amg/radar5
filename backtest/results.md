# Walk-forward backtest

Generated 2026-12-13 22:20 UTC. 32 stocks, 383,767 past predictions rebuilt (stock x day x level x horizon). Test years: 2023, 2024, 2025, 2026; each one is scored with candidates fitted only on earlier years.

Brier score: lower is better. "vs app" is the change in Brier against what the app shows today, with a 95% interval bootstrapped over stocks. A candidate is adopted only if it beats the app in every test year, the whole interval is below zero and it cuts the Brier score by at least 1%.

## 1 session

| Method | Cases | Avg predicted | Happened | Brier | Brier 2023 | Brier 2024 | Brier 2025 | Brier 2026 | vs app (95% CI) | Adopt |
|---|---|---|---|---|---|---|---|---|---|---|
| App today (historical frequency) | 94,759 | 8.1% | 8.4% | 0.0494 | — | 0.0489 | 0.0497 | 0.0495 | — | — |
| Volatility model only | 94,759 | 9.7% | 8.4% | 0.0517 | — | 0.0509 | 0.0525 | 0.0517 | 0.0024 (0.0017 to 0.0031) | no |
| Blend of both (weight fitted on past) | 94,759 | 8.4% | 8.4% | 0.0491 | — | 0.0486 | 0.0494 | 0.0491 | -0.0003 (-0.0005 to -0.0002) | no |
| Recalibrated (logistic on both + trend) | 94,759 | 7.8% | 8.4% | 0.0492 | — | 0.0488 | 0.0494 | 0.0493 | -0.0002 (-0.0004 to -0.0000) | no |
| Pooled across all stocks (distance in vol units, direction, trend) | 94,759 | 8.0% | 8.4% | 0.0508 | — | 0.0508 | 0.0506 | 0.0509 | 0.0014 (0.0009 to 0.0019) | no |
| Blend of own history and pooled (weight fitted on past) | 94,759 | 8.0% | 8.4% | 0.0492 | — | 0.0490 | 0.0493 | 0.0494 | -0.0001 (-0.0003 to 0.0000) | no |

Calibration of the app today:

| Shown | Cases | Avg shown | Happened |
|---|---|---|---|
| 0-10% | 75,455 | 1.2% | 1.3% |
| 10-20% | 5,681 | 14.4% | 15.2% |
| 20-30% | 3,553 | 24.8% | 26.9% |
| 30-40% | 2,843 | 34.8% | 35.9% |
| 40-50% | 2,363 | 44.8% | 46.8% |
| 50-60% | 2,181 | 54.9% | 54.4% |
| 60-70% | 1,782 | 64.9% | 67.7% |
| 70-80% | 852 | 73.5% | 72.9% |
| 80-90% | 49 | 81.9% | 77.6% |

App by daily trend and level direction (trend = price and 20-session average vs 50-session average, as in the app):

| Trend | Level | Cases | Avg shown | Happened | Gap | Brier |
|---|---|---|---|---|---|---|
| up | above | 10,795 | 15.2% | 16.1% | 0.9 pts | 0.0932 |
| up | below | 26,063 | 3.9% | 3.8% | -0.1 pts | 0.0245 |
| flat | above | 9,229 | 12.1% | 12.3% | 0.2 pts | 0.0677 |
| flat | below | 9,020 | 12.7% | 13.7% | 1.0 pts | 0.0744 |
| down | above | 27,832 | 4.0% | 4.1% | 0.1 pts | 0.0262 |
| down | below | 11,820 | 13.8% | 14.6% | 0.8 pts | 0.0853 |

## 5 sessions

| Method | Cases | Avg predicted | Happened | Brier | Brier 2023 | Brier 2024 | Brier 2025 | Brier 2026 | vs app (95% CI) | Adopt |
|---|---|---|---|---|---|---|---|---|---|---|
| App today (historical frequency) | 94,245 | 20.0% | 20.9% | 0.1025 | — | 0.1012 | 0.1033 | 0.1032 | — | — |
| Volatility model only | 94,245 | 22.9% | 20.9% | 0.1059 | — | 0.1045 | 0.1070 | 0.1063 | 0.0034 (0.0016 to 0.0053) | no |
| Blend of both (weight fitted on past) | 94,245 | 20.9% | 20.9% | 0.1019 | — | 0.1008 | 0.1026 | 0.1023 | -0.0006 (-0.0011 to -0.0001) | no |
| Recalibrated (logistic on both + trend) | 94,245 | 19.8% | 20.9% | 0.1021 | — | 0.1013 | 0.1021 | 0.1030 | -0.0004 (-0.0010 to 0.0002) | no |
| Pooled across all stocks (distance in vol units, direction, trend) | 94,245 | 20.6% | 20.9% | 0.1052 | — | 0.1039 | 0.1055 | 0.1062 | 0.0026 (0.0013 to 0.0041) | no |
| Blend of own history and pooled (weight fitted on past) | 94,245 | 20.2% | 20.9% | 0.1021 | — | 0.1010 | 0.1026 | 0.1029 | -0.0004 (-0.0009 to 0.0001) | no |

Calibration of the app today:

| Shown | Cases | Avg shown | Happened |
|---|---|---|---|
| 0-10% | 51,275 | 2.2% | 2.9% |
| 10-20% | 10,731 | 14.4% | 16.5% |
| 20-30% | 7,135 | 24.6% | 27.1% |
| 30-40% | 5,503 | 34.7% | 35.7% |
| 40-50% | 4,456 | 44.7% | 45.7% |
| 50-60% | 4,042 | 54.9% | 54.8% |
| 60-70% | 3,958 | 64.9% | 66.3% |
| 70-80% | 3,812 | 74.9% | 75.3% |
| 80-90% | 3,142 | 84.2% | 83.1% |
| 90-100% | 191 | 91.1% | 89.5% |

App by daily trend and level direction (trend = price and 20-session average vs 50-session average, as in the app):

| Trend | Level | Cases | Avg shown | Happened | Gap | Brier |
|---|---|---|---|---|---|---|
| up | above | 10,764 | 35.3% | 37.4% | 2.1 pts | 0.1678 |
| up | below | 26,004 | 11.2% | 11.7% | 0.5 pts | 0.0673 |
| flat | above | 9,165 | 26.6% | 26.8% | 0.2 pts | 0.1181 |
| flat | below | 8,943 | 27.0% | 28.6% | 1.6 pts | 0.1224 |
| down | above | 27,626 | 12.2% | 12.4% | 0.2 pts | 0.0752 |
| down | below | 11,743 | 33.0% | 35.4% | 2.4 pts | 0.1576 |

## 10 sessions

| Method | Cases | Avg predicted | Happened | Brier | Brier 2023 | Brier 2024 | Brier 2025 | Brier 2026 | vs app (95% CI) | Adopt |
|---|---|---|---|---|---|---|---|---|---|---|
| App today (historical frequency) | 93,597 | 27.8% | 29.4% | 0.1335 | — | 0.1312 | 0.1337 | 0.1358 | — | — |
| Volatility model only | 93,597 | 31.4% | 29.4% | 0.1368 | — | 0.1355 | 0.1378 | 0.1371 | 0.0033 (0.0011 to 0.0056) | no |
| Blend of both (weight fitted on past) | 93,597 | 29.2% | 29.4% | 0.1325 | — | 0.1310 | 0.1327 | 0.1339 | -0.0010 (-0.0018 to -0.0002) | no |
| Recalibrated (logistic on both + trend) | 93,597 | 27.9% | 29.4% | 0.1330 | — | 0.1319 | 0.1322 | 0.1352 | -0.0005 (-0.0014 to 0.0004) | no |
| Pooled across all stocks (distance in vol units, direction, trend) | 93,597 | 29.0% | 29.4% | 0.1368 | — | 0.1355 | 0.1367 | 0.1384 | 0.0033 (0.0013 to 0.0054) | no |
| Blend of own history and pooled (weight fitted on past) | 93,597 | 28.4% | 29.4% | 0.1330 | — | 0.1316 | 0.1329 | 0.1348 | -0.0005 (-0.0014 to 0.0003) | no |

Calibration of the app today:

| Shown | Cases | Avg shown | Happened |
|---|---|---|---|
| 0-10% | 37,750 | 2.8% | 4.3% |
| 10-20% | 11,340 | 14.7% | 18.1% |
| 20-30% | 8,772 | 24.7% | 27.1% |
| 30-40% | 7,062 | 34.8% | 38.7% |
| 40-50% | 6,250 | 44.8% | 46.6% |
| 50-60% | 5,504 | 54.9% | 55.2% |
| 60-70% | 5,245 | 64.9% | 64.8% |
| 70-80% | 5,204 | 75.0% | 74.7% |
| 80-90% | 5,171 | 85.0% | 84.0% |
| 90-100% | 1,299 | 91.8% | 90.8% |

App by daily trend and level direction (trend = price and 20-session average vs 50-session average, as in the app):

| Trend | Level | Cases | Avg shown | Happened | Gap | Brier |
|---|---|---|---|---|---|---|
| up | above | 10,721 | 47.1% | 49.1% | 2.0 pts | 0.1920 |
| up | below | 25,924 | 16.9% | 18.4% | 1.5 pts | 0.1007 |
| flat | above | 9,095 | 35.6% | 35.8% | 0.2 pts | 0.1435 |
| flat | below | 8,857 | 35.3% | 38.4% | 3.1 pts | 0.1519 |
| down | above | 27,361 | 18.7% | 19.5% | 0.8 pts | 0.1107 |
| down | below | 11,639 | 44.0% | 47.3% | 3.2 pts | 0.1847 |

## Caveats

- The universe was chosen in Nov 2026 from stocks that are liquid and under 2 AUD today (selection bias: stocks that went to zero or were delisted are missing).
- Levels, outcomes and returns use Yahoo daily bars; intraday order of high and low is unknown.
- Predictions on the same day across stocks are correlated, so the real amount of independent evidence is smaller than the case counts suggest.
