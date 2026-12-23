# Filters, previous lows and big falls: results (2026-12-23)

Rules: prereg-filtros.md (+ addenda) and prereg-caidas.md. Note: a first run used Yahoo range=max, which returns monthly bars; it was discarded and rerun on daily bars. The bootstrap random generator was also replaced (old LCG lost precision); conclusions of earlier files did not change.

## Filters (net per trade, 99.44% interval; * = random-distance control)
```
discovery | base | 221 | -0.57% | -1.68%..0.51% | win 43.44% | stop avg -6.04%
discovery | H1 | 214 | -0.56% | -1.73%..0.71% | win 44.39% | stop avg -6.11%
discovery | H2 | 146 | -0.42% | -1.74%..0.82% | win 45.21% | stop avg -5.92%
discovery | H3 | 139 | -0.20% | -1.60%..1.31% | win 46.76% | stop avg -5.97%
discovery | H4 | 73 | -0.20% | -2.07%..1.62% | win 49.32% | stop avg -5.85%
discovery | H5 | 9 | -3.41% | -8.41%..2.30% | win 33.33% | stop avg -7.55%
discovery | H6 | 123 | -0.12% | -1.76%..1.75% | win 48.78% | stop avg -6.27%
discovery | X1 | 221 | -0.38% | -1.20%..0.42% | win 28.96% | stop avg -2.93%
discovery | X2 | 221 | 0.02% | -1.55%..1.30% | win 51.13% | stop avg -8.69%
discovery | C | 7 | -0.83% | -3.12%..3.74% | win 28.57% | stop avg -3.12%
discovery | base* | 650 | -0.35% | -1.01%..0.24% | win 43.08% | stop avg -5.81%
discovery | X1* | 650 | -0.25% | -0.75%..0.25% | win 30.00% | stop avg -2.93%
confirm | base | 411 | -0.86% | -1.75%..-0.01% | win 42.82% | stop avg -6.34%
confirm | H1 | 398 | -0.85% | -1.69%..0.08% | win 43.22% | stop avg -6.44%
confirm | H2 | 277 | -1.04% | -2.16%..0.02% | win 39.71% | stop avg -6.22%
confirm | H3 | 293 | -1.05% | -2.05%..-0.08% | win 41.30% | stop avg -6.30%
confirm | H4 | 132 | -1.41% | -3.00%..0.20% | win 42.42% | stop avg -7.00%
confirm | H5 | 9 | -3.19% | -8.13%..2.39% | win 33.33% | stop avg -7.23%
confirm | H6 | 197 | -1.03% | -2.37%..0.33% | win 39.59% | stop avg -6.47%
confirm | X1 | 411 | -0.20% | -0.80%..0.41% | win 31.87% | stop avg -3.00%
confirm | X2 | 411 | -0.55% | -1.48%..0.41% | win 50.12% | stop avg -9.05%
confirm | C | 5 | -1.52% | -3.12%..3.28% | win 20.00% | stop avg -3.12%
confirm | base* | 1991 | -1.15% | -1.68%..-0.62% | win 43.40% | stop avg -7.49%
confirm | X1* | 1991 | -0.58% | -0.86%..-0.32% | win 27.47% | stop avg -3.11%
```

## Previous 6/12-month lows
```
{"set":"discovery","lb":126,"control":false,"trades":202,"stocks":27,"netMean":"-1.52%","ci99_55":["-3.1%","0.0%"],"reached5":"39.1%","lostLow":"56.4%","fallAfterLost21":"-18.0%","stopMean":"-7.3%"}
{"set":"discovery","lb":126,"control":true,"trades":196,"stocks":26,"netMean":"-1.09%","ci99_55":["-2.6%","0.5%"],"reached5":"43.4%","lostLow":"59.7%","fallAfterLost21":"-17.8%","stopMean":"-7.1%"}
{"set":"discovery","lb":252,"control":false,"trades":146,"stocks":23,"netMean":"-1.81%","ci99_55":["-3.5%","-0.1%"],"reached5":"39.0%","lostLow":"56.8%","fallAfterLost21":"-20.1%","stopMean":"-7.6%"}
{"set":"discovery","lb":252,"control":true,"trades":153,"stocks":25,"netMean":"-1.65%","ci99_55":["-3.7%","0.5%"],"reached5":"43.8%","lostLow":"56.9%","fallAfterLost21":"-20.0%","stopMean":"-8.2%"}
{"set":"confirm","lb":126,"control":false,"trades":437,"stocks":100,"netMean":"-1.76%","ci99_55":["-2.6%","-0.9%"],"reached5":"36.6%","lostLow":"59.0%","fallAfterLost21":"-17.4%","stopMean":"-7.0%"}
{"set":"confirm","lb":126,"control":true,"trades":440,"stocks":98,"netMean":"-1.67%","ci99_55":["-2.6%","-0.7%"],"reached5":"38.2%","lostLow":"58.9%","fallAfterLost21":"-16.6%","stopMean":"-7.1%"}
{"set":"confirm","lb":252,"control":false,"trades":316,"stocks":84,"netMean":"-2.02%","ci99_55":["-3.1%","-0.9%"],"reached5":"33.9%","lostLow":"62.7%","fallAfterLost21":"-17.8%","stopMean":"-6.9%"}
{"set":"confirm","lb":252,"control":true,"trades":316,"stocks":78,"netMean":"-1.05%","ci99_55":["-2.3%","0.2%"],"reached5":"43.4%","lostLow":"57.3%","fallAfterLost21":"-18.1%","stopMean":"-7.0%"}
```

## Big falls near 6-month lows
```
{"set":"confirm","gone":null,"mode":"E1","h":5,"control":false,"trades":261,"net":"-2.0%","ci":["-4.7%","1.1%"],"closeHigher":"42.5%","rebound10":"34.9%","keepFalling10":"32.2%","lowestWhenFalling":"-18.4%","gapNews":"83 -0.9%","noGap":"178 -2.6%"}
{"set":"confirm","gone":null,"mode":"E1","h":5,"control":true,"trades":708,"net":"-3.1%","ci":["-4.2%","-2.0%"],"closeHigher":"32.5%","rebound10":"25.3%","keepFalling10":"26.1%","lowestWhenFalling":"-16.9%","gapNews":"0 NaN%","noGap":"708 -3.1%"}
{"set":"confirm","gone":null,"mode":"E1","h":10,"control":false,"trades":258,"net":"-0.4%","ci":["-3.0%","2.8%"],"closeHigher":"48.8%","rebound10":"48.8%","keepFalling10":"40.3%","lowestWhenFalling":"-21.2%","gapNews":"83 2.4%","noGap":"175 -1.8%"}
{"set":"confirm","gone":null,"mode":"E1","h":10,"control":true,"trades":708,"net":"-2.7%","ci":["-4.3%","-1.2%"],"closeHigher":"38.0%","rebound10":"40.0%","keepFalling10":"41.2%","lowestWhenFalling":"-18.3%","gapNews":"0 NaN%","noGap":"708 -2.7%"}
{"set":"confirm","gone":null,"mode":"E1","h":21,"control":false,"trades":256,"net":"1.2%","ci":["-3.3%","5.1%"],"closeHigher":"47.7%","rebound10":"62.9%","keepFalling10":"54.7%","lowestWhenFalling":"-23.1%","gapNews":"83 5.9%","noGap":"173 -1.0%"}
{"set":"confirm","gone":null,"mode":"E1","h":21,"control":true,"trades":708,"net":"-1.4%","ci":["-4.4%","1.4%"],"closeHigher":"40.4%","rebound10":"54.5%","keepFalling10":"57.9%","lowestWhenFalling":"-22.3%","gapNews":"0 NaN%","noGap":"708 -1.4%"}
{"set":"confirm","gone":null,"mode":"E2","h":5,"control":false,"trades":225,"net":"-0.1%","ci":["-2.6%","2.3%"],"closeHigher":"40.9%","rebound10":"31.6%","keepFalling10":"19.1%","lowestWhenFalling":"-15.1%","gapNews":"71 1.6%","noGap":"154 -0.9%"}
{"set":"confirm","gone":null,"mode":"E2","h":5,"control":true,"trades":599,"net":"-2.8%","ci":["-4.0%","-1.6%"],"closeHigher":"37.1%","rebound10":"25.5%","keepFalling10":"25.2%","lowestWhenFalling":"-16.0%","gapNews":"0 NaN%","noGap":"599 -2.8%"}
{"set":"confirm","gone":null,"mode":"E2","h":10,"control":false,"trades":222,"net":"0.3%","ci":["-3.3%","3.6%"],"closeHigher":"45.0%","rebound10":"46.4%","keepFalling10":"34.2%","lowestWhenFalling":"-17.4%","gapNews":"71 2.3%","noGap":"151 -0.6%"}
{"set":"confirm","gone":null,"mode":"E2","h":10,"control":true,"trades":599,"net":"-2.0%","ci":["-3.6%","-0.3%"],"closeHigher":"38.6%","rebound10":"41.1%","keepFalling10":"40.6%","lowestWhenFalling":"-17.8%","gapNews":"0 NaN%","noGap":"599 -2.0%"}
{"set":"confirm","gone":null,"mode":"E2","h":21,"control":false,"trades":220,"net":"0.4%","ci":["-6.0%","6.5%"],"closeHigher":"44.1%","rebound10":"58.2%","keepFalling10":"50.5%","lowestWhenFalling":"-21.2%","gapNews":"71 3.5%","noGap":"149 -1.1%"}
{"set":"confirm","gone":null,"mode":"E2","h":21,"control":true,"trades":601,"net":"-1.1%","ci":["-4.6%","2.3%"],"closeHigher":"43.4%","rebound10":"54.9%","keepFalling10":"52.7%","lowestWhenFalling":"-23.0%","gapNews":"0 NaN%","noGap":"601 -1.1%"}
{"set":"discovery","gone":null,"mode":"E1","h":5,"control":false,"trades":114,"net":"-3.5%","ci":["-9.2%","1.5%"],"closeHigher":"37.7%","rebound10":"24.6%","keepFalling10":"28.1%","lowestWhenFalling":"-19.2%","gapNews":"31 -1.4%","noGap":"83 -4.2%"}
{"set":"discovery","gone":null,"mode":"E1","h":5,"control":true,"trades":292,"net":"-1.5%","ci":["-3.1%","0.2%"],"closeHigher":"43.2%","rebound10":"24.7%","keepFalling10":"20.9%","lowestWhenFalling":"-16.0%","gapNews":"0 NaN%","noGap":"292 -1.5%"}
{"set":"discovery","gone":null,"mode":"E1","h":10,"control":false,"trades":113,"net":"-5.2%","ci":["-11.8%","0.2%"],"closeHigher":"33.6%","rebound10":"35.4%","keepFalling10":"43.4%","lowestWhenFalling":"-20.6%","gapNews":"31 -2.3%","noGap":"82 -6.3%"}
{"set":"discovery","gone":null,"mode":"E1","h":10,"control":true,"trades":286,"net":"0.6%","ci":["-1.3%","2.4%"],"closeHigher":"47.2%","rebound10":"42.7%","keepFalling10":"33.2%","lowestWhenFalling":"-16.2%","gapNews":"0 NaN%","noGap":"286 0.6%"}
{"set":"discovery","gone":null,"mode":"E1","h":21,"control":false,"trades":112,"net":"-2.1%","ci":["-7.1%","3.5%"],"closeHigher":"46.4%","rebound10":"50.0%","keepFalling10":"58.0%","lowestWhenFalling":"-23.1%","gapNews":"31 0.7%","noGap":"81 -3.1%"}
{"set":"discovery","gone":null,"mode":"E1","h":21,"control":true,"trades":283,"net":"1.5%","ci":["-2.1%","5.1%"],"closeHigher":"49.5%","rebound10":"58.3%","keepFalling10":"46.6%","lowestWhenFalling":"-20.5%","gapNews":"0 NaN%","noGap":"283 1.5%"}
{"set":"discovery","gone":null,"mode":"E2","h":5,"control":false,"trades":98,"net":"-4.4%","ci":["-6.9%","-1.3%"],"closeHigher":"27.6%","rebound10":"18.4%","keepFalling10":"25.5%","lowestWhenFalling":"-15.0%","gapNews":"27 -4.1%","noGap":"71 -4.5%"}
{"set":"discovery","gone":null,"mode":"E2","h":5,"control":true,"trades":269,"net":"-2.1%","ci":["-4.0%","-0.3%"],"closeHigher":"39.0%","rebound10":"23.0%","keepFalling10":"19.3%","lowestWhenFalling":"-15.5%","gapNews":"0 NaN%","noGap":"269 -2.1%"}
{"set":"discovery","gone":null,"mode":"E2","h":10,"control":false,"trades":97,"net":"-3.1%","ci":["-6.3%","0.7%"],"closeHigher":"41.2%","rebound10":"32.0%","keepFalling10":"44.3%","lowestWhenFalling":"-16.7%","gapNews":"27 -2.8%","noGap":"70 -3.2%"}
{"set":"discovery","gone":null,"mode":"E2","h":10,"control":true,"trades":263,"net":"0.1%","ci":["-2.2%","2.3%"],"closeHigher":"46.8%","rebound10":"43.7%","keepFalling10":"31.9%","lowestWhenFalling":"-15.3%","gapNews":"0 NaN%","noGap":"263 0.1%"}
{"set":"discovery","gone":null,"mode":"E2","h":21,"control":false,"trades":96,"net":"-1.3%","ci":["-7.9%","6.4%"],"closeHigher":"45.8%","rebound10":"54.2%","keepFalling10":"57.3%","lowestWhenFalling":"-20.9%","gapNews":"27 2.6%","noGap":"69 -2.9%"}
{"set":"discovery","gone":null,"mode":"E2","h":21,"control":true,"trades":262,"net":"1.4%","ci":["-2.1%","5.1%"],"closeHigher":"50.4%","rebound10":"57.6%","keepFalling10":"46.2%","lowestWhenFalling":"-19.3%","gapNews":"0 NaN%","noGap":"262 1.4%"}
```

Survivorship: 1,148 codes left the list after 2017/2018 but Yahoo keeps data for only 8 of them, so delisted stocks are effectively missing.
