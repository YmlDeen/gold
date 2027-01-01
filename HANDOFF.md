HANDOFF (2027-01-01)
====================
Read this first. Read DESIGN.md before any UI change.

PROJECT
- XAU/USD chart and day-trade planner, Android Termux + APK
- Repo YmlDeen/gold, dir ~/projects/gold, run and layout: see README.md
- APK built by GitHub Actions workflow apk (port 8765), data separate from Termux

STATE
- Branch main. Last APK: gold-1.40 (commit 13da8d7), install not confirmed yet
- Done: tap no longer counts as a move (20-chart.js onPressedMoveEnd), confirmed on device
- Done: fibgann, aim, headtools (19, 41, 96 in src/app)
- Done: backup and restore drawings + toolmem to private repo YmlDeen/gold-data
  (button in Settings > Data Transfer, src/app/98-backup.js, gh_sync in gold.py), confirmed on device
- Done: Normal fib shows hit dot and fades after it; add custom levels in Fib Settings (confirmed in browser)
- Done: NeoWave Symmetrical rules (04a0fb3), not confirmed on device
- Done: compact menus, 40 color palette, wave degrees, news actual values and 15 min alerts
- Holiday calendar single source: gold.py, JS reads /calendar.js
- Known issue: .news-next bar is always hidden (head-v4 moves it to .head, then CSS hides it)
- Not confirmed on device: long-press crosshair, remember scroll switch, pause on API limit, screen-off news alert

NEXT
- Use 1.40 for a few days and collect bugs

OPEN
- backtest lab (scope not agreed; tools/backtest.js covers SD zones only)
- per-indicator timeframe (design not approved)
- price gap gold-api vs Twelve Data from price_diff.csv (result not confirmed)
- iOS build (idea only; Chaquopy is Android only)

DROPPED
- sqlite3 migration, auto backup (manual backup is done), login system

PARKED
- data gap 14-17 April 2025: API returns nothing

HOW TO WORK WITH THE OWNER
- Reply in simple Thai, very short; call the user คุณ and yourself ผม
- Owner installs the APK from Download himself
- Ask before editing; never guess file contents
- One paste-ready command block, no hash character inside it, do not use /tmp
- When output is needed back, copy it with termux-clipboard-set
- Patch blocks, not files; match exactly once and syntax-check before writing
- Short code or few files: put it all in the command block. Only with very many files: give files to download plus one command that moves them into place
- Run git status and git log first; a zip is only a snapshot
- Large changes on a feature branch; no force push, reset --hard or clean -fd without permission
- Run python3 check.py before commit, commit after tests pass
- Never commit config.json, ghsync.json (token), cache, drawings or signing keys (~/.gold-signing); never lose user drawings
- static/news_rules.json needs git add -f; new files need git add
- Build APK after several features or when stable, and ask first

COMMANDS
- check: python3 check.py
- save: git commit -am "msg" && git push
- build and install (WiFi needed): ./release.sh "msg"
- build only: gh workflow run apk, then gh run download ID -n gold-apk
- pack code: git archive HEAD -o ~/storage/downloads/gold.zip

LESSONS
- Every POST to gold.py needs header X-Gold: 1, else 403
- Restart the server after editing gold.py
- Termux: no /tmp; find and ls are aliased (do not rely on them)
- For touch bugs, add a temporary LOG button and read real events before fixing
- APK and Termux have separate drawings; backup overwrites the GitHub copy
- After deleting a code range, check no other function went with it
- node --check is not enough, call indicator draw too (tests/smoke.js does)
- DOM loops must end even with the test stub (no open-ended while on siblings)
- Test on localhost:8000 with fresh localStorage too
- New names in appended blocks of app.js must not clash with existing ones
- Do not use gsave while untracked files exist

APP.JS
- Edit src/app/*.js only, then run python tools/build.py
- static/app.js is generated, commit both
