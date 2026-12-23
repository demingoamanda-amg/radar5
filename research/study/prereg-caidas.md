# Buying after big falls near lows: pre-registered (written 2026-12-23 07:20 UTC, before running)

Research only; Amanda's strategy and orders are unchanged.

## Event ("ganga")
On signal day i: the close fell over the last 10 sessions by at least 4 x ATR14 (ATR measured on day i-10), and the
close is within 10% of the lowest low of the last 126 sessions (6 months, including today). Daily filters: close
0.20-2.00, 30-session average volume >= 3 M, monthly volatility >= 4%. At most one event per stock per 20 sessions.
Data: same 3,125-code list and Yahoo daily bars from 2008; verdict on the CONFIRMATION set, discovery set reported.

## Entry (two modes)
- E1 during the fall: buy at the next session's open.
- E2 first turn: wait up to 10 sessions for the first close above the previous session's high; buy at the next open.
  If it never comes, no trade.

## Holding (fixed in advance): exit at the close after 5, 10 and 21 sessions. No target, no stop.
6 tests (2 modes x 3 periods): intervals 99.17% (Bonferroni), bootstrap over months.

## Reported for each
Trades, net mean per trade (costs: A$3 per side on 5,000 A$, plus half tick + half tick slippage at entry and exit),
interval, share that close higher, share that rebound (high reaches +10% above entry at any time), share that keep
falling (a close 10% below entry at any time) and the average lowest close then.
Control: random eligible stock-days (same filters, no fall condition), same entry mode and holding.

## Company news vs "speculation"
We have no reliable announcement data (asx.com.au is not reachable from here). Proxy only: an event is "probably
news" if, within its 10-session window, one session opened at least 8% below the previous close (a gap); otherwise
"no gap". Reported separately as a proxy, not as proof.

## Survivorship
Codes in the 2017/2018 lists but not in the 2026 list (delisted or renamed) are reported separately where Yahoo
still has data, to show how much missing delisted stocks inflate the result.

## Verdict (confirmation set)
WINS if the interval is above 0, >= 100 trades, beats the control mean, and the discovery set points the same way.
LOSES if the interval is below 0. Otherwise cannot tell.
