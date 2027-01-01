Design rules (gold app)
=======================
Target rules. The app does not follow all of them yet. Single user.

USE COMES FIRST
1. One thumb on a phone (test at 393x738). Most used actions are easiest to reach.
2. Smooth: sheets follow the finger and snap with a short animation. No jumps or flicker.
3. Readable before decorative. If decoration hurts reading, remove it.
4. Judge a UI change on a real phone before merging.

ONE APP, ONE PATTERN
5. All menus and News use the same sheet: grabber, title with close button, section chips, content.
6. Sheets open at half screen. Drag up for full, drag down to shrink, then close.
   A tap on the chart or the X also closes it.
7. The bottom bar stays visible. Switching menus keeps the sheet height.
8. Tool buttons 3 columns (Trade Plan 2), switches 2, lists 1. Same spacing and radius everywhere.
9. Touch targets at least 44px.
10. Sheet headers are solid. Titles 20px.
11. News: one event per compact row. High and Medium first, Low on request.

LOOK
12. UI is white, grey, black only. No navy, no gold.
13. Color has meaning only: green/red for price and direction; red, orange, yellow for news impact;
    switch on = #34c759.
14. Selected bottom tab: Apple-style glass capsule. Active indicator: white fill, dark text.
15. No patterns in sheets or on the chart.
16. Font: Choco cooky everywhere, IBM Plex Sans Thai fallback. Owner approved, do not change.

BOTTOM BAR AND FULLSCREEN
17. Order: Draw, Trade Plan, timeframe wheel, Indicators, Settings.
18. Hold and slide to pick a menu; the bubble stretches. Respect reduced motion.
19. Fullscreen button top right, clear of the price axis. No landscape lock; follow rotation.

TODO
- Indicator toolbar on the chart (hide, settings, move, star, alert, remove).

CODE
- Edit JS in src/app, then run python tools/build.py. Never edit static/app.js directly.
