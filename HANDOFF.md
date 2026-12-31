HANDOFF (2027-01-01)
====================
Read this first. Read DESIGN.md before any UI change.

PROJECT
- XAU/USD chart and day-trade planner, Android Termux + APK
- Repo YmlDeen/gold, dir ~/projects/gold, run and layout: see README.md
- APK built by GitHub Actions workflow apk (port 8765), data separate from Termux

STATE
- Last APK: gold-1.30. Later commits are not in an APK yet
- Done: compact menus (src/app/95-compact.js and end of static/app.css, marked compact-v1)
- Done: injected CSS moved into static/app.css, dead code removed
- Done: drawing palette cut to 40 colors
- Done: wave degrees and early finish, news actual values, news alerts 15 min ahead
- Holiday calendar single source: gold.py, JS reads /calendar.js
- Known issue: .news-next bar is always hidden (head-v4 moves it to .head, then CSS hides it)
- Not confirmed on device: long-press crosshair, remember scroll switch, pause on API limit, screen-off news alert

OPEN
- NeoWave Symmetrical rules
- backtest lab (scope not agreed; tools/backtest.js covers SD zones only)
- per-indicator timeframe (design not approved)
- price gap gold-api vs Twelve Data from price_diff.csv (result not confirmed)

DROPPED
- sqlite3 migration, auto backup

PARKED
- data gap 14-17 April 2025: API returns nothing

HOW TO WORK WITH THE OWNER
- Reply in casual Thai with English tech terms, call the user คุณ, keep it short
- Ask before editing; never guess file contents
- One paste-ready command block, no hash character inside it, do not use /tmp
- When output is needed back, copy it with termux-clipboard-set
- Patch blocks, not files (use a script file only when too long); match exactly once and syntax-check before writing
- Run git status and git log first; a zip is only a snapshot
- Large changes on a feature branch; no force push, reset --hard or clean -fd without permission
- Run python3 check.py before commit, commit after tests pass
- Never commit config.json, cache, drawings or signing keys (~/.gold-signing); never lose user drawings
- static/news_rules.json needs git add -f; new files need git add
- Build APK after several features or when stable, and ask first

COMMANDS
- check: python3 check.py
- save: git commit -am "msg" && git push
- build and install (WiFi needed): ./release.sh "msg"
- pack code: git archive HEAD -o ~/storage/downloads/gold.zip

LESSONS
- After deleting a code range, check no other function went with it
- node --check is not enough, call indicator draw too (tests/smoke.js does)
- DOM loops must end even with the test stub (no open-ended while on siblings)
- Test on localhost:8000 with fresh localStorage too
- New names in appended blocks of app.js must not clash with existing ones
- Do not use gsave while untracked files exist

APP.JS
- Edit src/app/*.js only, then run python tools/build.py
- static/app.js is generated, commit both
