HANDOFF (2026-12-28)
====================
Read this first, then ROADMAP.md. Read DESIGN.md before any UI change.

PROJECT
- XAU/USD chart and day-trade planner, Android Termux + APK
- Repo YmlDeen/gold, dir ~/projects/gold, run: gold (http://127.0.0.1:8000)
- gold.py server, news.py news, static/ web UI, android/ WebView + Chaquopy
- APK built by GitHub Actions workflow apk (port 8765), data separate from Termux

STATE
- APK 1.24 built from 412ebf8 and installed; not yet checked inside the APK
- Done: injected CSS moved into static/app.css, dead code removed
- Done: drawing palette cut to 40 colors (tested in browser, passed)
- Done: wave degrees and early finish, news actual values, news alerts 15 min ahead (commits in git log)
- Holiday calendar already single source: gold.py, JS reads /calendar.js
- sqlite migration dropped by owner; auto backup skipped
- Known issue, not fixed: .news-next bar is always hidden (head-v4 moves it to .head, then CSS hides it)
- Not confirmed on device: long-press crosshair, remember scroll switch, pause on API limit, screen-off news alert

OPEN (see ROADMAP.md)
- backtest lab (scope not agreed; tools/backtest.js covers SD zones only)
- per-indicator timeframe (design not approved)
- price gap gold-api vs Twelve Data from price_diff.csv (result not confirmed)

HOW TO WORK WITH THE OWNER
- Reply in casual Thai with English tech terms, call the user คุณ, keep it short
- Ask before editing; never guess file contents
- One paste-ready command block at a time, no hash character inside it, do not use /tmp
- When output is needed back, end the command with: 2>&1 | termux-clipboard-set && echo copied
- Send code changes as a patch block, not files; match exactly once and syntax-check before writing
- Run git status and git log first; a zip is only a snapshot
- Large changes on a feature branch; no force push, reset --hard or clean -fd without permission
- Run python3 check.py before commit
- Never commit config.json, cache, drawings or signing keys (~/.gold-signing); never lose user drawings
- static/news_rules.json needs git add -f; new files need git add
- Font Choco cooky is approved, do not change it
- Build only when the owner asks

COMMANDS
- check: python3 check.py
- save: git commit -am "msg" && git push
- build and install (WiFi needed): ./release.sh "msg"
- pack code: git archive HEAD -o ~/storage/downloads/gold.zip

LESSONS
- After deleting a code range, check no other function went with it
- node --check is not enough, call indicator draw too (tests/smoke.js does)
- Test on localhost:8000 with fresh localStorage too
- New names in appended blocks of app.js must not clash with existing ones
- Do not use gsave while untracked files exist

APP.JS
- Edit src/app/*.js only, then run python tools/build.py
- static/app.js is generated, commit both
