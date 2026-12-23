# Bounce strategy blind test: results (2026-12-23)

Rules: prereg-rebote.md (committed before running). One JSON line per variant; MI6/OBM/CXO lines follow the main run.

```
{"variant":"main","trades":198,"months":63,"win":"47.98%","target":90,"stop":94,"time":14,"netMean":"-0.44%","ci95":["-1.49%","0.67%"],"h2018_21":"1.32% (23)","h2022_26":"-0.67% (175)","grossMean":"-0.32%"}
{"variant":"optimistic fill-day target","trades":198,"months":63,"win":"59.60%","target":113,"stop":71,"time":14,"netMean":"0.84%","ci95":["-0.13%","1.78%"],"h2018_21":"1.61% (23)","h2022_26":"0.74% (175)","grossMean":"0.96%"}
{"variant":"control","trades":545,"months":97,"win":"51.38%","target":266,"stop":247,"time":32,"netMean":"0.04%","ci95":["-0.62%","0.52%"],"h2018_21":"0.43% (141)","h2022_26":"-0.09% (404)","grossMean":"0.16%"}
{"variant":"control","trades":545,"months":97,"win":"62.94%","target":331,"stop":187,"time":27,"netMean":"1.16%","ci95":["0.61%","1.63%"],"h2018_21":"1.26% (141)","h2022_26":"1.12% (404)","grossMean":"1.28%"}
  MI6.AX 3 trades, net mean -5.22% win 0.00%
  OBM.AX 17 trades, net mean -2.58% win 23.53%
  CXO.AX 12 trades, net mean -3.78% win 25.00%
```

Main verdict: cannot tell (95% interval -1.49% to +0.67% per trade, 198 trades, 2018-2026).
Under the conservative fill-day rule the zone does no better than a random distance below the close (control +0.04%). Under the optimistic rule used in revision_rebote.py, even random entries show +1.16%, so that rule manufactures the edge.
