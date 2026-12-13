# Projected high/low backtest (range-2026-12)

Generated 2026-12-13 22:15 UTC. 32 stocks, test years 2023, 2024, 2025, 2026 (fitted methods use only earlier years).

Projected high = the level with a 50% chance of being reached; the 10%-90% band should contain the real high (or low) 80% of the time. **Coverage** = how often the real value ended at or below each quantile (ideal: 10% / 50% / 90%). **Pinball** = quantile loss in log-% points (lower is better, the main score). **Miss** = average gap between the real high/low and the projected one.

## 1 session, high

| Method | Cases | Cov 10% | Cov 50% | Cov 90% | Inside 10-90 | Band width | Pinball | Pinball 2023 | Pinball 2024 | Pinball 2025 | Pinball 2026 | Miss (50%) |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Own history (quantiles of past highs/lows, 2-year window) | 23,936 | 13.6% | 48.2% | 88.8% | 78.7% | 6.9% | 0.79 | — | 0.76 | 0.78 | 0.83 | 2.4% |
| Volatility model inverted (same maths as the app's model %) | 23,936 | 25.5% | 58.4% | 90.1% | 64.6% | 6.4% | 0.83 | — | 0.80 | 0.81 | 0.88 | 2.5% |
| Pooled: move in volatility units, all stocks, fitted on past years | 23,936 | 10.7% | 49.3% | 90.0% | 79.4% | 7.5% | 0.79 | — | 0.76 | 0.78 | 0.83 | 2.4% |
| ATR 14: move in ATR units, all stocks, fitted on past years | 23,936 | 10.6% | 49.4% | 90.7% | 80.3% | 7.5% | 0.78 | — | 0.75 | 0.77 | 0.82 | 2.4% |
| Naive: last n-session high/low repeats (median only) | 23,936 | — | 56.7% | — | — | — | — | — | — | — | — | 2.7% |

## 1 session, low

| Method | Cases | Cov 10% | Cov 50% | Cov 90% | Inside 10-90 | Band width | Pinball | Pinball 2023 | Pinball 2024 | Pinball 2025 | Pinball 2026 | Miss (50%) |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Own history (quantiles of past highs/lows, 2-year window) | 23,936 | 11.8% | 52.9% | 90.0% | 78.3% | 6.3% | 0.77 | — | 0.72 | 0.76 | 0.85 | 2.3% |
| Volatility model inverted (same maths as the app's model %) | 23,936 | 9.3% | 40.7% | 73.4% | 64.1% | 5.9% | 0.83 | — | 0.77 | 0.82 | 0.90 | 2.4% |
| Pooled: move in volatility units, all stocks, fitted on past years | 23,936 | 10.5% | 51.0% | 90.1% | 79.6% | 7.0% | 0.78 | — | 0.72 | 0.76 | 0.86 | 2.3% |
| ATR 14: move in ATR units, all stocks, fitted on past years | 23,936 | 10.1% | 51.0% | 90.2% | 80.3% | 7.0% | 0.77 | — | 0.72 | 0.76 | 0.85 | 2.3% |
| Naive: last n-session high/low repeats (median only) | 23,936 | — | 53.3% | — | — | — | — | — | — | — | — | 2.7% |

## 5 sessions, high

| Method | Cases | Cov 10% | Cov 50% | Cov 90% | Inside 10-90 | Band width | Pinball | Pinball 2023 | Pinball 2024 | Pinball 2025 | Pinball 2026 | Miss (50%) |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Own history (quantiles of past highs/lows, 2-year window) | 23,808 | 11.5% | 48.0% | 88.4% | 80.1% | 15.1% | 1.53 | — | 1.50 | 1.54 | 1.55 | 4.9% |
| Volatility model inverted (same maths as the app's model %) | 23,808 | 16.0% | 56.3% | 89.3% | 73.3% | 15.1% | 1.55 | — | 1.53 | 1.55 | 1.59 | 4.9% |
| Pooled: move in volatility units, all stocks, fitted on past years | 23,808 | 10.4% | 48.6% | 89.9% | 83.8% | 16.8% | 1.53 | — | 1.50 | 1.53 | 1.56 | 4.9% |
| ATR 14: move in ATR units, all stocks, fitted on past years | 23,808 | 10.4% | 49.4% | 90.7% | 84.6% | 16.6% | 1.50 | — | 1.49 | 1.49 | 1.52 | 4.8% |
| Naive: last n-session high/low repeats (median only) | 23,808 | — | 53.9% | — | — | — | — | — | — | — | — | 6.1% |

## 5 sessions, low

| Method | Cases | Cov 10% | Cov 50% | Cov 90% | Inside 10-90 | Band width | Pinball | Pinball 2023 | Pinball 2024 | Pinball 2025 | Pinball 2026 | Miss (50%) |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Own history (quantiles of past highs/lows, 2-year window) | 23,808 | 12.5% | 52.8% | 91.6% | 79.1% | 11.8% | 1.49 | — | 1.35 | 1.44 | 1.70 | 4.3% |
| Volatility model inverted (same maths as the app's model %) | 23,808 | 10.2% | 43.0% | 83.5% | 73.3% | 12.5% | 1.55 | — | 1.41 | 1.53 | 1.74 | 4.6% |
| Pooled: move in volatility units, all stocks, fitted on past years | 23,808 | 11.9% | 51.2% | 93.1% | 81.2% | 12.9% | 1.52 | — | 1.36 | 1.47 | 1.73 | 4.4% |
| ATR 14: move in ATR units, all stocks, fitted on past years | 23,808 | 11.1% | 50.7% | 93.1% | 82.3% | 13.2% | 1.52 | — | 1.38 | 1.46 | 1.72 | 4.4% |
| Naive: last n-session high/low repeats (median only) | 23,808 | — | 51.2% | — | — | — | — | — | — | — | — | 6.0% |

## 10 sessions, high

| Method | Cases | Cov 10% | Cov 50% | Cov 90% | Inside 10-90 | Band width | Pinball | Pinball 2023 | Pinball 2024 | Pinball 2025 | Pinball 2026 | Miss (50%) |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Own history (quantiles of past highs/lows, 2-year window) | 23,648 | 10.6% | 48.2% | 87.8% | 78.5% | 22.2% | 2.12 | — | 2.10 | 2.17 | 2.07 | 7.0% |
| Volatility model inverted (same maths as the app's model %) | 23,648 | 14.1% | 55.2% | 88.7% | 74.6% | 22.3% | 2.14 | — | 2.11 | 2.17 | 2.12 | 6.9% |
| Pooled: move in volatility units, all stocks, fitted on past years | 23,648 | 9.3% | 49.1% | 89.8% | 80.5% | 24.4% | 2.12 | — | 2.10 | 2.16 | 2.10 | 6.9% |
| ATR 14: move in ATR units, all stocks, fitted on past years | 23,648 | 9.4% | 49.7% | 90.7% | 81.5% | 23.7% | 2.06 | — | 2.08 | 2.09 | 2.02 | 6.8% |
| Naive: last n-session high/low repeats (median only) | 23,648 | — | 52.5% | — | — | — | — | — | — | — | — | 8.7% |

## 10 sessions, low

| Method | Cases | Cov 10% | Cov 50% | Cov 90% | Inside 10-90 | Band width | Pinball | Pinball 2023 | Pinball 2024 | Pinball 2025 | Pinball 2026 | Miss (50%) |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Own history (quantiles of past highs/lows, 2-year window) | 23,648 | 13.4% | 53.1% | 91.3% | 77.9% | 16.0% | 2.11 | — | 1.88 | 2.03 | 2.44 | 6.0% |
| Volatility model inverted (same maths as the app's model %) | 23,648 | 10.9% | 43.9% | 85.5% | 74.6% | 17.1% | 2.18 | — | 1.96 | 2.14 | 2.46 | 6.5% |
| Pooled: move in volatility units, all stocks, fitted on past years | 23,648 | 13.2% | 51.2% | 90.4% | 77.2% | 16.7% | 2.14 | — | 1.91 | 2.07 | 2.48 | 6.2% |
| ATR 14: move in ATR units, all stocks, fitted on past years | 23,648 | 11.8% | 50.3% | 90.5% | 78.9% | 17.9% | 2.17 | — | 1.96 | 2.08 | 2.49 | 6.2% |
| Naive: last n-session high/low repeats (median only) | 23,648 | — | 50.8% | — | — | — | — | — | — | — | — | 8.6% |

## Caveats

- Same universe and Yahoo data as backtest.mjs, with the same survivorship bias.
- Forecasts on the same day across stocks are correlated, so case counts overstate the independent evidence.
