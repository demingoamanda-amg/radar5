# Combined bounce rule (level + buying volume + RSI + MACD + volume pattern + OBV): results (2026-12-23)

Rules: prereg-regla-amanda.md. DESIGN 2008-2020 (99.72% intervals). Nothing passed, so the 2021-2026 HOLDOUT was not used.
```
{"per":"design","ver":"V1","band":"<2","exit":"XA","trades":1411,"net":"-1.04%","ci":["-1.62%","-0.56%"],"random":"-1.18%","hit":"41.67%","avgWin":"4.15%","avgLoss":"-4.74%"}
{"per":"design","ver":"V1","band":"<2","exit":"XH","trades":993,"net":"-0.21%","ci":["-2.46%","1.87%"],"random":"-1.06%","hit":"46.83%","avgWin":"11.18%","avgLoss":"-10.25%"}
{"per":"design","ver":"V1","band":"2-4","exit":"XA","trades":1583,"net":"-0.42%","ci":["-0.99%","0.03%"],"random":"-0.73%","hit":"45.48%","avgWin":"3.52%","avgLoss":"-3.71%"}
{"per":"design","ver":"V1","band":"2-4","exit":"XH","trades":1131,"net":"-0.92%","ci":["-3.71%","0.95%"],"random":"-0.02%","hit":"46.95%","avgWin":"7.49%","avgLoss":"-8.36%"}
{"per":"design","ver":"V1","band":">4","exit":"XA","trades":4640,"net":"-0.17%","ci":["-0.60%","0.14%"],"random":"-0.37%","hit":"48.23%","avgWin":"3.41%","avgLoss":"-3.50%"}
{"per":"design","ver":"V1","band":">4","exit":"XH","trades":3390,"net":"-0.61%","ci":["-2.76%","0.97%"],"random":"-0.48%","hit":"49.82%","avgWin":"7.48%","avgLoss":"-8.63%"}
{"per":"design","ver":"V2","band":"<2","exit":"XA","trades":181,"net":"-1.72%","ci":["-2.72%","-0.58%"],"random":"-1.11%","hit":"37.02%","avgWin":"4.04%","avgLoss":"-5.11%"}
{"per":"design","ver":"V2","band":"<2","exit":"XH","trades":171,"net":"-2.43%","ci":["-8.91%","1.95%"],"random":"-1.97%","hit":"46.20%","avgWin":"10.11%","avgLoss":"-13.20%"}
{"per":"design","ver":"V2","band":"2-4","exit":"XA","trades":157,"net":"-0.37%","ci":["-1.35%","0.65%"],"random":"-1.21%","hit":"46.50%","avgWin":"3.38%","avgLoss":"-3.63%"}
{"per":"design","ver":"V2","band":"2-4","exit":"XH","trades":151,"net":"-0.11%","ci":["-3.56%","3.45%"],"random":"1.38%","hit":"45.03%","avgWin":"8.82%","avgLoss":"-7.42%"}
{"per":"design","ver":"V2","band":">4","exit":"XA","trades":385,"net":"-0.36%","ci":["-1.13%","0.35%"],"random":"-0.28%","hit":"46.49%","avgWin":"3.57%","avgLoss":"-3.78%"}
{"per":"design","ver":"V2","band":">4","exit":"XH","trades":366,"net":"-0.41%","ci":["-3.18%","2.40%"],"random":"-0.59%","hit":"46.99%","avgWin":"9.43%","avgLoss":"-9.14%"}
{"per":"design","score":true,"band":"<2","exit":"XA","n":12423,"byScore":"0:1030 -1.18% hit 39.32% | 1:4273 -1.13% hit 39.43% | 2:4634 -1.29% hit 38.11% | 3:1978 -1.22% hit 39.33% | 4:454 -1.24% hit 37.67% | 5:54 -1.42% hit 37.04%","slopePerCondition":"-0.04%","ci":["-0.18%","0.10%"]}
{"per":"design","score":true,"band":"<2","exit":"XH","n":12423,"byScore":"0:1030 0.26% hit 47.96% | 1:4273 -0.04% hit 46.31% | 2:4634 -0.38% hit 45.21% | 3:1978 -0.78% hit 44.24% | 4:454 -0.27% hit 44.49% | 5:54 -1.23% hit 48.15%","slopePerCondition":"-0.28%","ci":["-0.90%","0.29%"]}
{"per":"design","score":true,"band":"2-4","exit":"XA","n":13793,"byScore":"0:1276 -0.56% hit 42.95% | 1:5082 -0.53% hit 42.19% | 2:4904 -0.64% hit 42.33% | 3:2041 -0.65% hit 41.01% | 4:455 -0.71% hit 40.22% | 5:35 -1.15% hit 34.29%","slopePerCondition":"-0.05%","ci":["-0.16%","0.05%"]}
{"per":"design","score":true,"band":"2-4","exit":"XH","n":13793,"byScore":"0:1276 -0.05% hit 51.33% | 1:5082 -0.11% hit 49.39% | 2:4904 -0.36% hit 48.67% | 3:2041 -0.45% hit 48.51% | 4:455 -0.65% hit 45.93% | 5:35 1.84% hit 40.00%","slopePerCondition":"-0.14%","ci":["-0.56%","0.19%"]}
{"per":"design","score":true,"band":">4","exit":"XA","n":43505,"byScore":"0:4221 -0.21% hit 46.51% | 1:16316 -0.26% hit 47.34% | 2:15641 -0.29% hit 46.33% | 3:5958 -0.42% hit 45.54% | 4:1271 -0.24% hit 47.29% | 5:98 -0.41% hit 50.00%","slopePerCondition":"-0.05%","ci":["-0.13%","0.03%"]}
{"per":"design","score":true,"band":">4","exit":"XH","n":43505,"byScore":"0:4221 -0.00% hit 51.34% | 1:16316 -0.08% hit 51.19% | 2:15641 -0.10% hit 50.76% | 3:5958 -0.24% hit 49.65% | 4:1271 -0.16% hit 48.15% | 5:98 -1.29% hit 48.98%","slopePerCondition":"-0.07%","ci":["-0.37%","0.25%"]}
```
