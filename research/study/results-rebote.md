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

## Holding period (addendum, 98.75% intervals)

```
{"hold":5,"variant":"main","trades":198,"months":63,"win":"47.98%","target":90,"stop":94,"time":14,"netMean":"-0.44%","ci95":["-1.82%","0.98%"],"h2018_21":"1.32% (23)","h2022_26":"-0.67% (175)","grossMean":"-0.32%"}
{"hold":5,"variant":"control","trades":545,"months":97,"win":"51.38%","target":266,"stop":247,"time":32,"netMean":"0.04%","ci95":["-0.76%","0.69%"],"h2018_21":"0.43% (141)","h2022_26":"-0.09% (404)","grossMean":"0.16%"}
{"hold":10,"variant":"main","trades":163,"months":64,"win":"50.31%","target":81,"stop":80,"time":2,"netMean":"-0.31%","ci95":["-2.10%","1.05%"],"h2018_21":"2.40% (20)","h2022_26":"-0.69% (143)","grossMean":"-0.19%"}
{"hold":10,"variant":"control","trades":426,"months":99,"win":"50.70%","target":207,"stop":216,"time":3,"netMean":"-0.07%","ci95":["-0.98%","0.68%"],"h2018_21":"0.36% (123)","h2022_26":"-0.24% (303)","grossMean":"0.05%"}
{"hold":15,"variant":"main","trades":143,"months":60,"win":"51.05%","target":72,"stop":71,"time":0,"netMean":"-0.27%","ci95":["-1.91%","1.28%"],"h2018_21":"2.24% (16)","h2022_26":"-0.58% (127)","grossMean":"-0.15%"}
{"hold":15,"variant":"control","trades":391,"months":95,"win":"50.64%","target":195,"stop":194,"time":2,"netMean":"-0.26%","ci95":["-1.25%","0.68%"],"h2018_21":"0.77% (101)","h2022_26":"-0.62% (290)","grossMean":"-0.14%"}
{"hold":21,"variant":"main","trades":130,"months":60,"win":"50.00%","target":64,"stop":66,"time":0,"netMean":"-0.41%","ci95":["-1.93%","1.14%"],"h2018_21":"2.38% (16)","h2022_26":"-0.80% (114)","grossMean":"-0.29%"}
{"hold":21,"variant":"control","trades":332,"months":98,"win":"50.60%","target":165,"stop":167,"time":0,"netMean":"-0.44%","ci95":["-1.45%","0.49%"],"h2018_21":"0.24% (90)","h2022_26":"-0.70% (242)","grossMean":"-0.32%"}
```

No period passes or fails clearly: all cannot tell. From 10 sessions on, time exits almost vanish; about half the trades end at the stop, with an average loss near 6% (close-based stop) against +5% at the target.
