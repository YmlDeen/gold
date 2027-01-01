import ast, glob, re, shutil, subprocess, sys

ALLOWED = set("""
.gitignore README.md HANDOFF.md DESIGN.md ELLIOTTWAVE.md
gold.py news.py thaigold.py check.py release.sh
static/index.html static/app.css static/app.js static/news.js static/news_rules.json
static/sw.js static/manifest.json static/icon.svg static/choco.ttf
""".split())
FOLDERS = ("android/", ".github/", "src/", "tests/", "tools/", "licenses/")
NODE = shutil.which("node")

def read(path):
    return open(path, encoding="utf-8").read()

html, js, py = read("static/index.html"), read("static/app.js"), read("gold.py")

def html_ids():
    ids = set(re.findall(r'\bid="([\w-]+)"', html + js))
    used = set(re.findall(r'\$\("([\w-]+)"\)', js))
    state = re.search(r"let S=\{(.*?)\}", js)
    if not state:
        return "ไม่เจอ let S ใน app.js"
    used |= set(re.findall(r"(\w+):", state.group(1)))
    if used - ids:
        return "id ที่ไม่มีใน HTML: " + ", ".join(sorted(used - ids))

def draw_tools():
    shapes = ast.literal_eval(re.search(r"^SHAPES = (\{.*\})", py, re.M).group(1))
    missing = set(re.findall(r'data-tool="(\w+)"', html)) - set(shapes)
    if missing:
        return "เครื่องมือที่ไม่มีใน SHAPES: " + ", ".join(sorted(missing))

def git_files():
    tracked = subprocess.check_output(["git", "ls-files"], text=True).split()
    extra = [f for f in tracked if f not in ALLOWED and not f.startswith(FOLDERS)]
    if extra:
        return "ไฟล์เกินใน git: " + ", ".join(extra)

def python_syntax():
    for path in ("gold.py", "news.py", "thaigold.py"):
        try:
            compile(read(path), path, "exec")
        except SyntaxError as e:
            return path + ": " + str(e)

def js_build():
    parts = b"".join(open(p, "rb").read() for p in sorted(glob.glob("src/app/*.js")))
    if parts != open("static/app.js", "rb").read():
        return "static/app.js ไม่ตรงกับ src/app ให้รัน python tools/build.py"

def js_syntax():
    if NODE and subprocess.run([NODE, "--check", "static/app.js"]).returncode:
        return "app.js syntax ผิด"

def tests():
    runs = [(sys.executable, p) for p in sorted(glob.glob("tests/test_*.py"))]
    if NODE:
        runs += [(NODE, p) for p in ["tests/smoke.js"] + sorted(glob.glob("tests/test_*.js"))]
    failed = [p for cmd, p in runs if subprocess.run([cmd, p]).returncode]
    if failed:
        return "test ไม่ผ่าน: " + ", ".join(failed)

if not NODE:
    print("SKIP ตรวจ JS (ไม่มี node)")
checks = (html_ids, draw_tools, git_files, python_syntax, js_build, js_syntax, tests)
fails = [msg for msg in (check() for check in checks) if msg]
for msg in fails:
    print("FAIL", msg)
if not fails:
    print("PASS")
sys.exit(1 if fails else 0)
