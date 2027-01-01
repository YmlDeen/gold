HANDOFF (2027-01-01)
====================
Read this first. Read DESIGN.md before any UI change.

NOW
- Branch main. Last APK: gold-1.40 (13da8d7), install not confirmed
- Next: use 1.40 for a few days and collect bugs
- Known bug: .news-next bar is always hidden (head-v4 moves it to .head, then CSS hides it)
- Not confirmed on device: NeoWave Symmetrical rules, long-press crosshair,
  remember scroll switch, pause on API limit, screen-off news alert

PROJECT
- XAU/USD chart and day-trade planner, Android Termux + APK (layout: README.md)
- Repo YmlDeen/gold, dir ~/projects/gold
- APK built by GitHub Actions workflow apk (port 8765)
- Drawing backup: Settings > Data Transfer, to private repo YmlDeen/gold-data
  (src/app/98-backup.js, gh_sync in gold.py)
- Holiday calendar single source: gold.py, JS reads /calendar.js

OWNER
- Reply in simple Thai, very short; call the user คุณ and yourself ผม
- Ask before editing; never guess file contents
- Owner installs the APK from Download himself

COMMAND BLOCKS
- One paste-ready block, no hash character inside it, do not use /tmp
- Short code or few files: put it all in the block
- Very many files: give files to download plus one command that moves them into place
- When output is needed back, copy it with termux-clipboard-set

WORKFLOW
1. git status and git log first; a zip is only a snapshot
2. Large changes go on a feature branch
3. Patch blocks, not files; match exactly once and syntax-check before writing
4. python3 check.py, then commit only if it passes
5. Build APK after several features or when stable, and ask first

NEVER
- Force push, reset --hard or clean -fd without permission
- Commit config.json, ghsync.json (token), cache, drawings or ~/.gold-signing
- Lose user drawings

COMMANDS
- check: python3 check.py
- save: git commit -am "msg" && git push
- build and install (WiFi needed): ./release.sh "msg"
- build only: gh workflow run apk, then gh run download ID -n gold-apk
- pack code: git archive HEAD -o ~/storage/downloads/gold.zip

CODE
- Edit src/app/*.js only, run python tools/build.py, commit both src and static/app.js
- New tests named tests/test_*.js or tests/test_*.py run automatically
- A new file outside android, .github, src, tests, tools must be added to ALLOWED in check.py
- New files need git add; static/news_rules.json needs git add -f

LESSONS
- Server: every POST to gold.py needs header X-Gold: 1 (else 403); restart after editing
- Termux: no /tmp; find and ls are aliased; no gsave while untracked files exist
- Touch bugs: add a temporary LOG button and read real events before fixing
- APK and Termux have separate drawings; backup overwrites the GitHub copy
- After deleting a code range, check no other function went with it
- node --check is not enough, call indicator draw too (tests/smoke.js does)
- DOM loops must end even with the test stub (no open-ended while on siblings)
- Test on localhost:8000 with fresh localStorage too
- Names in appended blocks of app.js must not clash with existing ones

LATER
- Open: backtest lab (scope not agreed; tools/backtest.js covers SD zones only),
  per-indicator timeframe (design not approved),
  gold-api vs Twelve Data price gap from price_diff.csv (result not confirmed),
  iOS build (idea only; Chaquopy is Android only)
- Dropped: sqlite3 migration, auto backup, login system
- Parked: data gap 14-17 April 2025, API returns nothing
