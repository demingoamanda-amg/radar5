# Radar5 signal study: pre-registered criteria (written 2026-12-23 06:05 UTC, before any evaluation)

Data: Yahoo daily bars 2016-12 to 2026-12, core universe (32 stocks), check set uranium ASX + CXL (6).
Forecasts: origins every 5 sessions; every probability uses only outcomes resolved before the origin (expanding window).
Evaluation window: origins from 2021-01-01. Sub-periods: 2021-2023 and 2024-2026.

## A. Direction (close after h sessions above origin close), h = 5, 21, 63
Variants (9 signals + 1 combination = 10, x 3 horizons = 30 tests): trend, 5-day reversal, 63-day momentum,
volume conditioned on price move, market state (Small Ords), relative strength vs Small Ords, commodity driver,
support/resistance zone (incl. bounce), ridge logistic combination.
Benchmarks: coin (0.5) and pooled historical frequency (expanding). Metrics: Brier, Brier skill score vs historical
frequency (BSS), log loss, AUC.
A variant "adds something" only if: BSS > 0 with a 95% interval Bonferroni-corrected for 30 tests (99.83%),
block-bootstrapped over dates, entirely above 0; BSS > 0 in both sub-periods; AUC >= 0.52.
Abandon direction as the main target if no variant passes (inconclusive if intervals are too wide to rule out BSS >= 2%).

## B. Barrier target: +5% before -3% within 21 sessions (and ATR-scaled: +2 ATR14 before -1.2 ATR14)
Entry at the next session's open. If both barriers touch in the same session, count the stop (conservative).
No barrier by session 21: exit at that close. Cost 1.0% per round trip (brokerage + spread on sub-$2 stocks).
Entry sets: all origins (baseline), support zone, support bounce. 6 tests.
An entry set "works" only if mean net return > 0 with a Bonferroni (6 tests) 95% interval above 0, better than the
all-origins baseline, and positive in both sub-periods.

## C. Is P10-P90 good or just wide?
Compare the register-52 style empirical quantiles (5y window) with a naive normal interval from 60-session volatility:
coverage (target 80%), average width, interval score. Lower interval score wins.
