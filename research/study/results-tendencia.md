# Trend-following test: results (2026-12-23)

Rules: prereg-tendencia.md. Main period 2018-2025, holdout 2026. Intervals 97.5% (bootstrap over months). maxDrawdownSumOfTrades is the sum of per-trade returns (x 5,000 A$ per trade = dollars).

```
{"version":"V1 chandelier","trades":165,"netMean":"3.29%","ci":["-0.72%","8.03%"],"excessMean":"0.01%","excessCi":["-2.62%","3.36%"],"holdSameDates":"3.28%","random":"5.19% (154)","win":"48.48%","avgWin":"19.50%","avgLoss":"-11.97%","durSessions":"25.7","worstLosingStreak":8,"maxDrawdownSumOfTrades":"-176.52%","top5ShareOfProfit":"72.30%","meanWithoutTop5":"0.94%","holdout2026":"-1.89% (41)","holdoutExcess":"0.20%","best":["MSB.AX 2024-03-13 117.16%","DRO.AX 2025-06-05 112.07%","APX.AX 2024-08-01 62.63%","CXO.AX 2021-01-06 50.99%","RSG.AX 2019-06-26 49.56%"]}
   MI6.AX 4 trades, mean 12.15%
   OBM.AX 12 trades, mean -1.25%
   CXO.AX 13 trades, mean 8.17%
   BOE.AX 2 trades, mean -0.38%
{"version":"V2 EMA20","trades":198,"netMean":"0.59%","ci":["-2.04%","3.80%"],"excessMean":"-1.08%","excessCi":["-3.30%","1.21%"],"holdSameDates":"1.67%","random":"1.34% (185)","win":"35.86%","avgWin":"18.03%","avgLoss":"-9.16%","durSessions":"16.2","worstLosingStreak":12,"maxDrawdownSumOfTrades":"-232.80%","top5ShareOfProfit":"338.56%","meanWithoutTop5":"-1.44%","holdout2026":"-2.52% (52)","holdoutExcess":"-0.92%","best":["MSB.AX 2024-03-13 165.31%","DRO.AX 2025-06-05 87.69%","RSG.AX 2019-06-26 49.56%","DRO.AX 2024-06-03 46.63%","SBM.AX 2025-08-28 45.83%"]}
   MI6.AX 7 trades, mean -0.60%
   OBM.AX 13 trades, mean 0.19%
   CXO.AX 14 trades, mean 3.09%
   BOE.AX 2 trades, mean -3.06%
```

Verdict: both versions CANNOT TELL (not adopted). V1 earns the same as holding the eligible set over the same dates (excess +0.01%), does worse than a random eligible stock on the same date, 72% of its profit comes from 5 trades, and the 2026 holdout is negative. V2 is below holding the set.
