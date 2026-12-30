import pathlib, subprocess, sys

root = pathlib.Path(__file__).resolve().parent.parent
target = root / "static/app.js"
out = b"".join(p.read_bytes() for p in sorted((root / "src/app").glob("*.js")))

def changed(path):
    return subprocess.run(["git", "diff", "HEAD", "--quiet", "--", path], cwd=root).returncode != 0

if target.read_bytes() != out:
    if changed("static/app.js") and not changed("src"):
        sys.exit("static/app.js ถูกแก้ตรง ๆ ย้ายการแก้ไปที่ src/app ก่อน")
    target.write_bytes(out)
print("build ok", len(out))
