# Walk-forward backtest

Generated 2026-11-30 23:17 UTC. 32 stocks, 383,260 past predictions rebuilt (stock x day x level x horizon). Test years: 2023, 2024, 2025, 2026; each one is scored with candidates fitted only on earlier years.

Brier score: lower is better. "vs app" is the change in Brier against what the app shows today, with a 95% interval bootstrapped over stocks. A candidate is adopted only if it beats the app in every test year, the whole interval is below zero and it cuts the Brier score by at least 1%.

## 1 session

| Method | Cases | Avg predicted | Happened | Brier | Brier 2023 | Brier 2024 | Brier 2025 | Brier 2026 | vs app (95% CI) | Adopt |
|---|---|---|---|---|---|---|---|---|---|---|
| App today (historical frequency) | 125,438 | 8.4% | 8.4% | 0.0502 | 0.0526 | 0.0489 | 0.0497 | 0.0496 | — | — |
| Volatility model only | 125,438 | 9.7% | 8.4% | 0.0527 | 0.0555 | 0.0509 | 0.0525 | 0.0519 | 0.0025 (0.0017 to 0.0032) | no |
| Blend of both (weight fitted on past) | 125,438 | 8.7% | 8.4% | 0.0499 | 0.0524 | 0.0486 | 0.0494 | 0.0492 | -0.0003 (-0.0004 to -0.0002) | no |
| Recalibrated (logistic on both + trend) | 125,438 | 7.9% | 8.4% | 0.0500 | 0.0524 | 0.0488 | 0.0494 | 0.0494 | -0.0002 (-0.0004 to 0.0000) | no |
| Pooled across all stocks (distance in vol units, direction, trend) | 125,438 | 7.5% | 8.4% | 0.0534 | 0.0611 | 0.0508 | 0.0506 | 0.0509 | 0.0032 (0.0026 to 0.0038) | no |
| Blend of own history and pooled (weight fitted on past) | 125,438 | 8.1% | 8.4% | 0.0501 | 0.0526 | 0.0490 | 0.0493 | 0.0495 | -0.0001 (-0.0003 to 0.0001) | no |

Calibration of the app today:

| Shown | Cases | Avg shown | Happened |
|---|---|---|---|
| 0-10% | 98,612 | 1.2% | 1.2% |
| 10-20% | 7,978 | 14.4% | 14.6% |
| 20-30% | 4,980 | 24.8% | 25.4% |
| 30-40% | 3,978 | 34.8% | 34.6% |
| 40-50% | 3,367 | 44.8% | 45.6% |
| 50-60% | 2,911 | 54.8% | 52.8% |
| 60-70% | 2,472 | 64.8% | 66.2% |
| 70-80% | 1,076 | 73.4% | 71.7% |
| 80-90% | 64 | 82.2% | 79.7% |

## 5 sessions

| Method | Cases | Avg predicted | Happened | Brier | Brier 2023 | Brier 2024 | Brier 2025 | Brier 2026 | vs app (95% CI) | Adopt |
|---|---|---|---|---|---|---|---|---|---|---|
| App today (historical frequency) | 124,922 | 20.7% | 21.0% | 0.1035 | 0.1061 | 0.1012 | 0.1033 | 0.1033 | — | — |
| Volatility model only | 124,922 | 23.1% | 21.0% | 0.1065 | 0.1080 | 0.1045 | 0.1070 | 0.1064 | 0.0030 (0.0014 to 0.0046) | no |
| Blend of both (weight fitted on past) | 124,922 | 21.6% | 21.0% | 0.1029 | 0.1057 | 0.1009 | 0.1026 | 0.1025 | -0.0006 (-0.0011 to -0.0000) | no |
| Recalibrated (logistic on both + trend) | 124,922 | 20.7% | 21.0% | 0.1041 | 0.1095 | 0.1013 | 0.1022 | 0.1032 | 0.0006 (-0.0003 to 0.0014) | no |
| Pooled across all stocks (distance in vol units, direction, trend) | 124,922 | 21.0% | 21.0% | 0.1088 | 0.1194 | 0.1039 | 0.1055 | 0.1063 | 0.0054 (0.0041 to 0.0066) | no |
| Blend of own history and pooled (weight fitted on past) | 124,922 | 20.8% | 21.0% | 0.1037 | 0.1083 | 0.1010 | 0.1026 | 0.1030 | 0.0003 (-0.0002 to 0.0008) | no |

Calibration of the app today:

| Shown | Cases | Avg shown | Happened |
|---|---|---|---|
| 0-10% | 65,681 | 2.3% | 2.7% |
| 10-20% | 14,716 | 14.4% | 15.5% |
| 20-30% | 9,779 | 24.7% | 25.5% |
| 30-40% | 7,508 | 34.7% | 34.4% |
| 40-50% | 6,368 | 44.7% | 44.4% |
| 50-60% | 5,553 | 54.8% | 54.3% |
| 60-70% | 5,519 | 64.9% | 65.4% |
| 70-80% | 5,332 | 74.9% | 74.7% |
| 80-90% | 4,225 | 84.3% | 82.8% |
| 90-100% | 241 | 91.2% | 87.6% |

## 10 sessions

| Method | Cases | Avg predicted | Happened | Brier | Brier 2023 | Brier 2024 | Brier 2025 | Brier 2026 | vs app (95% CI) | Adopt |
|---|---|---|---|---|---|---|---|---|---|---|
| App today (historical frequency) | 92,458 | 27.9% | 29.5% | 0.1335 | — | 0.1312 | 0.1337 | 0.1358 | — | — |
| Volatility model only | 92,458 | 31.4% | 29.5% | 0.1367 | — | 0.1355 | 0.1378 | 0.1370 | 0.0033 (0.0011 to 0.0057) | no |
| Blend of both (weight fitted on past) | 92,458 | 29.3% | 29.5% | 0.1325 | — | 0.1312 | 0.1327 | 0.1338 | -0.0010 (-0.0017 to -0.0001) | no |
| Recalibrated (logistic on both + trend) | 92,458 | 28.0% | 29.5% | 0.1330 | — | 0.1320 | 0.1323 | 0.1351 | -0.0005 (-0.0014 to 0.0004) | no |
| Pooled across all stocks (distance in vol units, direction, trend) | 92,458 | 29.1% | 29.5% | 0.1369 | — | 0.1357 | 0.1368 | 0.1383 | 0.0034 (0.0013 to 0.0056) | no |
| Blend of own history and pooled (weight fitted on past) | 92,458 | 28.4% | 29.5% | 0.1330 | — | 0.1317 | 0.1329 | 0.1347 | -0.0005 (-0.0014 to 0.0005) | no |

Calibration of the app today:

| Shown | Cases | Avg shown | Happened |
|---|---|---|---|
| 0-10% | 37,229 | 2.8% | 4.3% |
| 10-20% | 11,206 | 14.7% | 18.0% |
| 20-30% | 8,673 | 24.7% | 27.1% |
| 30-40% | 6,985 | 34.8% | 38.7% |
| 40-50% | 6,193 | 44.8% | 46.6% |
| 50-60% | 5,450 | 54.9% | 55.2% |
| 60-70% | 5,181 | 64.9% | 64.9% |
| 70-80% | 5,147 | 75.0% | 74.9% |
| 80-90% | 5,107 | 85.0% | 84.0% |
| 90-100% | 1,287 | 91.8% | 90.8% |

## Caveats

- The universe was chosen in Nov 2026 from stocks that are liquid and under 2 AUD today (selection bias: stocks that went to zero or were delisted are missing).
- Levels, outcomes and returns use Yahoo daily bars; intraday order of high and low is unknown.
- Predictions on the same day across stocks are correlated, so the real amount of independent evidence is smaller than the case counts suggest.
