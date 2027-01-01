import ast, re, shutil, subprocess, sys

def read(p):
    return open(p, encoding="utf-8").read()

html, js, py = read("static/index.html"), read("static/app.js"), read("gold.py")
fails = []

ids = set(re.findall(r'\bid="([\w-]+)"', html + js))
used = set(re.findall(r'\$\("([\w-]+)"\)', js))
state = re.search(r"let S=\{(.*?)\}", js)
if state:
    used |= set(re.findall(r"(\w+):", state.group(1)))
else:
    fails.append("ไม่เจอ let S ใน app.js")
if used - ids:
    fails.append("id ที่ไม่มีใน HTML: " + ", ".join(sorted(used - ids)))

shapes = ast.literal_eval(re.search(r"^SHAPES = (\{.*\})", py, re.M).group(1))
missing = set(re.findall(r'data-tool="(\w+)"', html)) - set(shapes)
if missing:
    fails.append("เครื่องมือที่ไม่มีใน SHAPES: " + ", ".join(sorted(missing)))

allowed = {".gitignore", "HANDOFF.md", "gold.py", "check.py", "static/index.html", "static/app.css", "static/app.js", "gold_hist2.py", "static/sw.js", "static/manifest.json", "static/icon.svg"}
tracked = set(subprocess.check_output(["git", "ls-files"], text=True).split())
allowed |= {"DESIGN.md", "ROADMAP.md", "release.sh", "check.py", "check_data.py", "ELLIOTTWAVE.md"}
allowed |= {"README.md", "news.py", "static/news.js", "static/news_rules.json"}
tracked = {f for f in tracked if not f.startswith(("android/", ".github/", "tests/", "tools/", "src/"))}
if tracked - allowed:
    fails.append("ไฟล์เกินใน git: " + ", ".join(sorted(tracked - allowed)))

try:
    compile(py, "gold.py", "exec")
except SyntaxError as e:
    fails.append("gold.py: " + str(e))

if shutil.which("node"):
    if subprocess.run(["node", "--check", "static/app.js"]).returncode:
        fails.append("app.js syntax ผิด")
else:
    print("SKIP app.js syntax (ไม่มี node)")

allowed |= {"smoke.js", "backtest.js", "static/choco.ttf"}
fails[:] = [f for f in fails if not (f.startswith("ไฟล์เกินใน git") and not (tracked - allowed))]
if shutil.which("node") and subprocess.run(["node", "tests/smoke.js"]).returncode:
    fails.append("smoke test ไม่ผ่าน")

if shutil.which("node") and subprocess.run(["node", "tests/test_plan.js"]).returncode:
    fails.append("test plan ไม่ผ่าน")
if shutil.which("node") and subprocess.run(["node", "tests/test_neorules.js"]).returncode:
    fails.append("test neorules ไม่ผ่าน")
if shutil.which("node") and subprocess.run(["node", "tests/test_tap.js"]).returncode:
    fails.append("test tap ไม่ผ่าน")
if subprocess.run([sys.executable, "tests/test_drawings.py"]).returncode:
    fails.append("test drawings ไม่ผ่าน")
allowed |= {"test_plan.js", "test_drawings.py", "test_neorules.js"}
fails[:] = [f for f in fails if not (f.startswith("ไฟล์เกินใน git") and not (tracked - allowed))]

if b"".join(open(p, "rb").read() for p in sorted(__import__("glob").glob("src/app/*.js"))) != open("static/app.js", "rb").read():
    fails.append("static/app.js ไม่ตรงกับ src/app ให้รัน python tools/build.py")

for f in fails:
    print("FAIL", f)
if not fails:
    print("PASS")
sys.exit(1 if fails else 0)
