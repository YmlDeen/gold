Design rules (gold app)
=======================
These are the target rules. The app does not follow all of them yet.

USE COMES FIRST
1. Design for one thumb on a phone (test at 393x738). The most used actions are the easiest to reach.
2. Smooth: sheets follow the finger and snap with a short animation. No jumps or flicker.
3. Readable before decorative. If decoration makes text harder to read, remove the decoration.
4. Judge a UI change on a real phone before merging.

ONE APP, ONE PATTERN
5. All menus and News use the same sheet: grabber, title with close button, section chips, content.
6. Every sheet opens at half screen. Drag up for full screen, drag down to shrink, then close.
   A tap on the chart or the X also closes it.
7. The bottom bar stays visible. Switching menus keeps the sheet height.
8. Tool buttons are in 3 columns, switches in 2, lists in 1. Same spacing and corner radius everywhere.
9. Touch targets are at least 44px.
10. Sheet headers are solid. Sheet titles are 20px.
11. News shows one event per compact row. High and Medium show first, Low on request.

LOOK
12. Theme: dark, accent gold f2c14e (hex). Green and red are for price and trade direction,
    and red, orange and yellow also mark news impact.
13. No new colors or patterns. No patterns on the chart.
    Existing patterns are faint backgrounds behind sheet titles only:
    Gyroid = splash, icon and drawing sheet, Triangles = trade, Cubic = analysis,
    Grid = settings, Honeycomb = result sheet, Lightning = price alert.
14. Font: Choco cooky everywhere, IBM Plex Sans Thai as fallback. The owner approved this font, do not change it.
