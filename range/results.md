# Projected high/low backtest (range-2026-12)

Generated 2027-01-01 08:42 UTC. 32 stocks, test years 2023, 2024, 2025, 2026 (fitted methods use only earlier years).

Projected high = the level with a 50% chance of being reached; the 10%-90% band should contain the real high (or low) 80% of the time. **Coverage** = how often the real value ended at or below each quantile (ideal: 10% / 50% / 90%). **Pinball** = quantile loss in log-% points (lower is better, the main score). **Miss** = average gap between the real high/low and the projected one.

## 1 session, high

| Method | Cases | Cov 10% | Cov 50% | Cov 90% | Inside 10-90 | Band width | Pinball | Pinball 2023 | Pinball 2024 | Pinball 2025 | Pinball 2026 | Miss (50%) |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Own history (quantiles of past highs/lows, 2-year window) | 24,320 | 13.5% | 48.3% | 88.9% | 78.8% | 6.9% | 0.79 | — | 0.76 | 0.78 | 0.82 | 2.4% |
| Volatility model inverted (same maths as the app's model %) | 24,320 | 25.4% | 58.5% | 90.2% | 64.8% | 6.4% | 0.83 | — | 0.80 | 0.81 | 0.87 | 2.5% |
| Pooled: move in volatility units, all stocks, fitted on past years | 24,320 | 10.6% | 49.5% | 90.2% | 79.6% | 7.6% | 0.79 | — | 0.76 | 0.78 | 0.82 | 2.4% |
| ATR 14: move in ATR units, all stocks, fitted on past years | 24,320 | 10.6% | 49.4% | 90.8% | 80.5% | 7.5% | 0.78 | — | 0.75 | 0.77 | 0.81 | 2.4% |
| Naive: last n-session high/low repeats (median only) | 24,320 | — | 56.6% | — | — | — | — | — | — | — | — | 2.7% |

## 1 session, low

| Method | Cases | Cov 10% | Cov 50% | Cov 90% | Inside 10-90 | Band width | Pinball | Pinball 2023 | Pinball 2024 | Pinball 2025 | Pinball 2026 | Miss (50%) |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Own history (quantiles of past highs/lows, 2-year window) | 24,320 | 11.7% | 52.9% | 90.1% | 78.5% | 6.3% | 0.77 | — | 0.72 | 0.76 | 0.84 | 2.3% |
| Volatility model inverted (same maths as the app's model %) | 24,320 | 9.2% | 40.6% | 73.5% | 64.3% | 5.9% | 0.83 | — | 0.77 | 0.82 | 0.89 | 2.4% |
| Pooled: move in volatility units, all stocks, fitted on past years | 24,320 | 10.4% | 51.1% | 90.1% | 79.7% | 7.0% | 0.78 | — | 0.72 | 0.76 | 0.85 | 2.3% |
| ATR 14: move in ATR units, all stocks, fitted on past years | 24,320 | 10.0% | 51.0% | 90.1% | 80.3% | 7.0% | 0.77 | — | 0.72 | 0.76 | 0.83 | 2.3% |
| Naive: last n-session high/low repeats (median only) | 24,320 | — | 53.2% | — | — | — | — | — | — | — | — | 2.6% |

## 5 sessions, high

| Method | Cases | Cov 10% | Cov 50% | Cov 90% | Inside 10-90 | Band width | Pinball | Pinball 2023 | Pinball 2024 | Pinball 2025 | Pinball 2026 | Miss (50%) |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Own history (quantiles of past highs/lows, 2-year window) | 24,192 | 11.4% | 48.1% | 88.5% | 80.2% | 15.2% | 1.53 | — | 1.50 | 1.54 | 1.54 | 4.9% |
| Volatility model inverted (same maths as the app's model %) | 24,192 | 15.9% | 56.4% | 89.4% | 73.5% | 15.1% | 1.55 | — | 1.53 | 1.55 | 1.57 | 4.9% |
| Pooled: move in volatility units, all stocks, fitted on past years | 24,192 | 10.3% | 49.0% | 90.2% | 84.1% | 16.9% | 1.53 | — | 1.50 | 1.53 | 1.55 | 4.8% |
| ATR 14: move in ATR units, all stocks, fitted on past years | 24,192 | 10.3% | 49.9% | 90.9% | 84.9% | 16.7% | 1.50 | — | 1.49 | 1.49 | 1.51 | 4.7% |
| Naive: last n-session high/low repeats (median only) | 24,192 | — | 53.9% | — | — | — | — | — | — | — | — | 6.1% |

## 5 sessions, low

| Method | Cases | Cov 10% | Cov 50% | Cov 90% | Inside 10-90 | Band width | Pinball | Pinball 2023 | Pinball 2024 | Pinball 2025 | Pinball 2026 | Miss (50%) |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Own history (quantiles of past highs/lows, 2-year window) | 24,192 | 12.4% | 52.6% | 91.6% | 79.2% | 11.9% | 1.49 | — | 1.35 | 1.44 | 1.68 | 4.3% |
| Volatility model inverted (same maths as the app's model %) | 24,192 | 10.1% | 42.8% | 83.5% | 73.4% | 12.6% | 1.55 | — | 1.41 | 1.53 | 1.72 | 4.6% |
| Pooled: move in volatility units, all stocks, fitted on past years | 24,192 | 11.8% | 51.2% | 93.1% | 81.4% | 12.9% | 1.51 | — | 1.36 | 1.47 | 1.71 | 4.4% |
| ATR 14: move in ATR units, all stocks, fitted on past years | 24,192 | 10.9% | 50.6% | 93.1% | 82.4% | 13.3% | 1.51 | — | 1.38 | 1.46 | 1.69 | 4.4% |
| Naive: last n-session high/low repeats (median only) | 24,192 | — | 51.1% | — | — | — | — | — | — | — | — | 5.9% |

## 10 sessions, high

| Method | Cases | Cov 10% | Cov 50% | Cov 90% | Inside 10-90 | Band width | Pinball | Pinball 2023 | Pinball 2024 | Pinball 2025 | Pinball 2026 | Miss (50%) |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Own history (quantiles of past highs/lows, 2-year window) | 24,032 | 10.6% | 48.2% | 87.9% | 78.5% | 22.2% | 2.11 | — | 2.10 | 2.17 | 2.06 | 7.0% |
| Volatility model inverted (same maths as the app's model %) | 24,032 | 14.1% | 55.3% | 88.8% | 74.8% | 22.3% | 2.13 | — | 2.11 | 2.17 | 2.10 | 6.9% |
| Pooled: move in volatility units, all stocks, fitted on past years | 24,032 | 9.3% | 49.3% | 90.0% | 80.8% | 24.6% | 2.11 | — | 2.10 | 2.16 | 2.08 | 6.9% |
| ATR 14: move in ATR units, all stocks, fitted on past years | 24,032 | 9.4% | 49.9% | 90.9% | 81.7% | 23.9% | 2.06 | — | 2.08 | 2.09 | 2.01 | 6.8% |
| Naive: last n-session high/low repeats (median only) | 24,032 | — | 52.3% | — | — | — | — | — | — | — | — | 8.7% |

## 10 sessions, low

| Method | Cases | Cov 10% | Cov 50% | Cov 90% | Inside 10-90 | Band width | Pinball | Pinball 2023 | Pinball 2024 | Pinball 2025 | Pinball 2026 | Miss (50%) |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Own history (quantiles of past highs/lows, 2-year window) | 24,032 | 13.2% | 53.0% | 91.3% | 78.1% | 16.0% | 2.10 | — | 1.88 | 2.03 | 2.39 | 6.0% |
| Volatility model inverted (same maths as the app's model %) | 24,032 | 10.8% | 43.8% | 85.5% | 74.7% | 17.1% | 2.17 | — | 1.96 | 2.14 | 2.42 | 6.4% |
| Pooled: move in volatility units, all stocks, fitted on past years | 24,032 | 12.9% | 51.1% | 90.5% | 77.5% | 16.8% | 2.13 | — | 1.91 | 2.07 | 2.43 | 6.2% |
| ATR 14: move in ATR units, all stocks, fitted on past years | 24,032 | 11.6% | 50.2% | 90.6% | 79.3% | 18.0% | 2.16 | — | 1.96 | 2.09 | 2.45 | 6.2% |
| Naive: last n-session high/low repeats (median only) | 24,032 | — | 50.6% | — | — | — | — | — | — | — | — | 8.6% |

## Caveats

- Same universe and Yahoo data as backtest.mjs, with the same survivorship bias.
- Forecasts on the same day across stocks are correlated, so case counts overstate the independent evidence.
