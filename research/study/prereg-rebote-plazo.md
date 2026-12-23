# Addendum (written 2026-12-23 06:55 UTC, before running): holding period only

Same rules, universe, costs and fill-day rule as prereg-rebote.md. Only the maximum holding period changes:
5 (reference), 10, 15 and 21 sessions, counting the buy day. Zone selection unchanged (5-session history test).
Four periods on the same data: intervals are Bonferroni-corrected for 4 tests (98.75%), bootstrap over months.
Verdict per period: WINS if the interval is entirely above 0, positive in both halves and >= 100 trades;
LOSES if entirely below 0; otherwise cannot tell. Control (random distance, no history test) reported per period.
