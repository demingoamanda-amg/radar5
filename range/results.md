# Projected high/low backtest (range-2026-12)

Generated 2026-12-01 21:58 UTC. 32 stocks, test years 2023, 2024, 2025, 2026 (fitted methods use only earlier years).

Projected high = the level with a 50% chance of being reached; the 10%-90% band should contain the real high (or low) 80% of the time. **Coverage** = how often the real value ended at or below each quantile (ideal: 10% / 50% / 90%). **Pinball** = quantile loss in log-% points (lower is better, the main score). **Miss** = average gap between the real high/low and the projected one.

## 1 session, high

| Method | Cases | Cov 10% | Cov 50% | Cov 90% | Inside 10-90 | Band width | Pinball | Pinball 2023 | Pinball 2024 | Pinball 2025 | Pinball 2026 | Miss (50%) |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Own history (quantiles of past highs/lows, 2-year window) | 23,680 | 13.6% | 48.3% | 88.9% | 78.8% | 6.9% | 0.79 | — | 0.76 | 0.78 | 0.83 | 2.4% |
| Volatility model inverted (same maths as the app's model %) | 23,680 | 25.5% | 58.5% | 90.1% | 64.6% | 6.4% | 0.83 | — | 0.80 | 0.81 | 0.88 | 2.5% |
| Pooled: move in volatility units, all stocks, fitted on past years | 23,680 | 10.6% | 49.3% | 90.0% | 79.5% | 7.5% | 0.79 | — | 0.76 | 0.78 | 0.83 | 2.4% |
| ATR 14: move in ATR units, all stocks, fitted on past years | 23,680 | 10.6% | 49.4% | 90.8% | 80.4% | 7.5% | 0.78 | — | 0.75 | 0.77 | 0.82 | 2.4% |
| Naive: last n-session high/low repeats (median only) | 23,680 | — | 56.8% | — | — | — | — | — | — | — | — | 2.7% |

## 1 session, low

| Method | Cases | Cov 10% | Cov 50% | Cov 90% | Inside 10-90 | Band width | Pinball | Pinball 2023 | Pinball 2024 | Pinball 2025 | Pinball 2026 | Miss (50%) |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Own history (quantiles of past highs/lows, 2-year window) | 23,680 | 11.8% | 52.9% | 90.0% | 78.3% | 6.3% | 0.77 | — | 0.72 | 0.76 | 0.85 | 2.3% |
| Volatility model inverted (same maths as the app's model %) | 23,680 | 9.3% | 40.7% | 73.4% | 64.2% | 5.9% | 0.83 | — | 0.77 | 0.82 | 0.90 | 2.4% |
| Pooled: move in volatility units, all stocks, fitted on past years | 23,680 | 10.5% | 51.0% | 90.1% | 79.7% | 6.9% | 0.78 | — | 0.72 | 0.76 | 0.86 | 2.3% |
| ATR 14: move in ATR units, all stocks, fitted on past years | 23,680 | 10.0% | 51.0% | 90.2% | 80.4% | 7.0% | 0.77 | — | 0.72 | 0.76 | 0.85 | 2.3% |
| Naive: last n-session high/low repeats (median only) | 23,680 | — | 53.3% | — | — | — | — | — | — | — | — | 2.6% |

## 5 sessions, high

| Method | Cases | Cov 10% | Cov 50% | Cov 90% | Inside 10-90 | Band width | Pinball | Pinball 2023 | Pinball 2024 | Pinball 2025 | Pinball 2026 | Miss (50%) |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Own history (quantiles of past highs/lows, 2-year window) | 23,552 | 11.5% | 48.3% | 88.5% | 80.1% | 15.1% | 1.53 | — | 1.50 | 1.54 | 1.54 | 4.9% |
| Volatility model inverted (same maths as the app's model %) | 23,552 | 16.1% | 56.5% | 89.3% | 73.3% | 15.1% | 1.55 | — | 1.53 | 1.55 | 1.59 | 4.9% |
| Pooled: move in volatility units, all stocks, fitted on past years | 23,552 | 10.5% | 48.7% | 89.9% | 83.8% | 16.7% | 1.53 | — | 1.50 | 1.53 | 1.55 | 4.9% |
| ATR 14: move in ATR units, all stocks, fitted on past years | 23,552 | 10.5% | 49.5% | 90.7% | 84.6% | 16.5% | 1.50 | — | 1.49 | 1.49 | 1.52 | 4.8% |
| Naive: last n-session high/low repeats (median only) | 23,552 | — | 54.3% | — | — | — | — | — | — | — | — | 6.1% |

## 5 sessions, low

| Method | Cases | Cov 10% | Cov 50% | Cov 90% | Inside 10-90 | Band width | Pinball | Pinball 2023 | Pinball 2024 | Pinball 2025 | Pinball 2026 | Miss (50%) |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Own history (quantiles of past highs/lows, 2-year window) | 23,552 | 12.6% | 53.0% | 91.7% | 79.1% | 11.8% | 1.49 | — | 1.35 | 1.44 | 1.72 | 4.3% |
| Volatility model inverted (same maths as the app's model %) | 23,552 | 10.2% | 43.2% | 83.6% | 73.4% | 12.5% | 1.56 | — | 1.41 | 1.53 | 1.75 | 4.6% |
| Pooled: move in volatility units, all stocks, fitted on past years | 23,552 | 11.9% | 51.3% | 93.2% | 81.3% | 12.9% | 1.52 | — | 1.36 | 1.47 | 1.75 | 4.4% |
| ATR 14: move in ATR units, all stocks, fitted on past years | 23,552 | 11.0% | 50.7% | 93.2% | 82.4% | 13.3% | 1.52 | — | 1.38 | 1.46 | 1.73 | 4.4% |
| Naive: last n-session high/low repeats (median only) | 23,552 | — | 51.6% | — | — | — | — | — | — | — | — | 5.9% |

## 10 sessions, high

| Method | Cases | Cov 10% | Cov 50% | Cov 90% | Inside 10-90 | Band width | Pinball | Pinball 2023 | Pinball 2024 | Pinball 2025 | Pinball 2026 | Miss (50%) |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Own history (quantiles of past highs/lows, 2-year window) | 23,392 | 10.7% | 48.6% | 87.9% | 78.5% | 22.2% | 2.11 | — | 2.10 | 2.17 | 2.06 | 7.0% |
| Volatility model inverted (same maths as the app's model %) | 23,392 | 14.2% | 55.6% | 88.8% | 74.6% | 22.2% | 2.13 | — | 2.11 | 2.17 | 2.12 | 6.9% |
| Pooled: move in volatility units, all stocks, fitted on past years | 23,392 | 9.3% | 49.0% | 89.7% | 80.5% | 24.3% | 2.11 | — | 2.10 | 2.16 | 2.08 | 6.9% |
| ATR 14: move in ATR units, all stocks, fitted on past years | 23,392 | 9.3% | 49.5% | 90.6% | 81.5% | 23.6% | 2.06 | — | 2.08 | 2.09 | 2.01 | 6.8% |
| Naive: last n-session high/low repeats (median only) | 23,392 | — | 52.4% | — | — | — | — | — | — | — | — | 8.7% |

## 10 sessions, low

| Method | Cases | Cov 10% | Cov 50% | Cov 90% | Inside 10-90 | Band width | Pinball | Pinball 2023 | Pinball 2024 | Pinball 2025 | Pinball 2026 | Miss (50%) |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Own history (quantiles of past highs/lows, 2-year window) | 23,392 | 13.5% | 53.4% | 91.4% | 77.9% | 16.0% | 2.11 | — | 1.88 | 2.03 | 2.46 | 6.0% |
| Volatility model inverted (same maths as the app's model %) | 23,392 | 11.0% | 44.1% | 85.6% | 74.6% | 17.1% | 2.18 | — | 1.96 | 2.14 | 2.48 | 6.5% |
| Pooled: move in volatility units, all stocks, fitted on past years | 23,392 | 13.2% | 51.1% | 90.4% | 77.3% | 16.7% | 2.15 | — | 1.91 | 2.07 | 2.51 | 6.2% |
| ATR 14: move in ATR units, all stocks, fitted on past years | 23,392 | 11.7% | 50.2% | 90.5% | 79.0% | 17.9% | 2.18 | — | 1.97 | 2.09 | 2.51 | 6.3% |
| Naive: last n-session high/low repeats (median only) | 23,392 | — | 50.8% | — | — | — | — | — | — | — | — | 8.6% |

## Caveats

- Same universe and Yahoo data as backtest.mjs, with the same survivorship bias.
- Forecasts on the same day across stocks are correlated, so case counts overstate the independent evidence.
