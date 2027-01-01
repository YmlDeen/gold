#!/usr/bin/env python3
import bisect, csv, json, os, shutil, sys, threading, time, urllib.parse, urllib.request, webbrowser
from datetime import date, datetime, timedelta, timezone
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

PORT = 8000
URL = f"http://127.0.0.1:{PORT}"
HOME_DIR = os.environ.get("GOLD_HOME") or os.path.expanduser("~/projects/gold")
CONFIG = os.path.join(HOME_DIR, "config.json")
LIB = os.path.join(HOME_DIR, "klinecharts.js")
LIB_URL = "https://cdn.jsdelivr.net/npm/klinecharts@9.8.10/dist/umd/klinecharts.min.js"
PRICE = os.path.join(HOME_DIR, "price.json")
HISTORY = os.path.join(HOME_DIR, "history.json")
DRAWINGS = os.path.join(HOME_DIR, "drawings.json")
DRAWINGS2 = os.path.join(HOME_DIR, "drawings2.json")
SHAPES = {"fgChannel": 3, "fgTimeZone": 2, "fgFan": 2, "fgTime": 3, "fgCircles": 2, "fgSpiral": 2, "fgArcs": 2, "fgWedge": 3, "fgPitchfan": 3, "fgBox": 2, "fgFixed": 2, "fgSquare": 2, "fgGannFan": 2, "waveHarm": 4, "waveABCD": 3, "waveGartley": 4, "waveBat": 4, "waveButterfly": 4, "waveCrab": 4, "waveCypher": 4, "horizontalStraightLine": 1, "segment": 2, "fibonacciLine": 2, "ruler": 2, "rect": 2, "priceChannelLine": 3, "rayLine": 2, "fibExt": 3, "zoneBand": 2, "elliott": 6, "waveABC": 4, "waveWXY": 4, "waveWXYXZ": 6, "waveABCDE": 6, "wavePImpulse": 6, "waveDiagL": 6, "waveDiagE": 6, "wavePABC": 4, "wavePTri": 6, "waveDiametric": 8, "waveSymmetrical": 10, "path": 100, "circle": 2, "hray": 1, "note": 1, "neoAB": 2, "neoABC": 3, "neoA": 2, "ewAB": 2, "ewABC": 3, "longPos": 3, "shortPos": 3}
DEFAULTS = {"key": "", "bal": "500", "risk": "1", "buf": "4", "offset": "0", "levels": ""}
PERIODS = [("เมื่อวาน", 1), ("1 สัปดาห์", 5), ("1 เดือน", 22), ("3 เดือน", 66), ("6 เดือน", 132)]

STATIC = os.path.join(HOME_DIR, "static")
FILES = {"/news_rules.json": ("news_rules.json", "application/json"), "/news.js": ("news.js", "application/javascript"), "/app.css": ("app.css", "text/css"), "/app.js": ("app.js", "application/javascript"), "/sw.js": ("sw.js", "application/javascript"),
         "/manifest.json": ("manifest.json", "application/manifest+json"), "/icon.svg": ("icon.svg", "image/svg+xml")}


def read_json(path, default):
    try:
        with open(path, encoding="utf-8") as f:
            return json.load(f)
    except (OSError, ValueError):
        return default


def write_json(path, data):
    os.makedirs(HOME_DIR, exist_ok=True)
    tmp = f"{path}.{threading.get_ident()}.tmp"
    with open(tmp, "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, indent=2)
    os.chmod(tmp, 0o600)
    os.replace(tmp, path)


TOOLMEM = os.path.join(HOME_DIR, "toolmem.json")


def clean_drawings(items):
    out = []
    for d in items:
        kind, pts = d["type"], d["pts"]
        wave = kind.startswith(("wave", "elliott", "path"))
        if not (2 if wave else SHAPES[kind]) <= len(pts) <= SHAPES[kind]:
            raise ValueError("ข้อมูลเส้นไม่ถูกต้อง")
        out.append({"type": kind, "pts": [{"t": None if p.get("t") is None else int(p["t"]), "v": float(p["v"])} for p in pts]})
        if d.get("role") in ("stop", "tp", "sr", "zone"):
            out[-1]["role"] = d["role"]
        if d.get("text"):
            out[-1]["text"] = str(d["text"])[:60]
        c = str(d.get("color", ""))
        if len(c) == 7 and c[0] == "#" and all(x in "0123456789abcdefABCDEF" for x in c[1:]):
            out[-1]["color"] = c
        if d.get("width") in (1, 3, 4):
            out[-1]["width"] = d["width"]
        if d.get("preset") in ("neo", "ew", "nw", "harm", "abcd", *(f"d{i}" for i in range(1, 15))):
            out[-1]["preset"] = d["preset"]
        if d.get("noline"):
            out[-1]["noline"] = True
        if d.get("fill") in ("solid", "none"):
            out[-1]["fill"] = d["fill"]
        if d.get("group"):
            out[-1]["group"] = str(d["group"])[:40]
        if d.get("name"):
            out[-1]["name"] = str(d["name"])[:40]
        if d.get("hidden"):
            out[-1]["hidden"] = True
        if d.get("lock"):
            out[-1]["lock"] = True
    return out


def drawings():
    if os.path.exists(DRAWINGS2):
        try:
            with open(DRAWINGS2, encoding="utf-8") as f:
                return clean_drawings(json.load(f))
        except Exception:
            raise ValueError("อ่านไฟล์เส้นวาดไม่ได้ ยังไม่เซฟทับ")
    return [{"type": "horizontalStraightLine", "pts": [{"t": None, "v": v}]} for v in read_json(DRAWINGS, [])]


def config():
    return {**DEFAULTS, **read_json(CONFIG, {})}


def get_json(url, headers=None):
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0", **(headers or {})})
    with urllib.request.urlopen(req, timeout=15) as r:
        return json.load(r)


HOLIDAYS = ("12-25", "01-01")
EARLY_CLOSE = {"12-24": 19}
THIN_DAYS = ("12-31",)


def calendar():
    return {"holidays": HOLIDAYS, "earlyClose": EARLY_CLOSE}


def holiday(day):
    return date.fromisoformat(day[:10]).weekday() >= 5 or day[5:10] in HOLIDAYS


def full_days(bars):
    out = []
    for b in bars:
        prev = sorted(float(x["high"]) - float(x["low"]) for x in out[-20:])
        if len(prev) >= 10 and float(b["high"]) - float(b["low"]) < 0.25 * prev[len(prev) // 2]:
            continue
        out.append(b)
    return out


CSV_LOCK = threading.Lock()
GAPS = {}


def backup_path(name):
    folder = os.path.join(HOME_DIR, "backups")
    os.makedirs(folder, exist_ok=True)
    return os.path.join(folder, name)


def keep_days(tf, path, bars, cols):
    with open(path, encoding="utf-8", newline="") as f:
        rows = {r["datetime"]: r for r in csv.DictReader(f)}
    closed = sorted(bars, key=lambda b: b["datetime"])[:-1]
    if not closed or not rows:
        return ""
    last = max(rows)
    if closed[0]["datetime"][:10] > last:
        return f"ข้อมูลย้อนหลัง {tf} ขาดช่วงหลัง {last}"
    changed = False
    for b in closed:
        day = b["datetime"][:10]
        if day >= last and (day not in rows or any(float(rows[day][c]) != float(b[c]) for c in cols)):
            rows[day] = {"datetime": day, **{c: b[c] for c in cols}}
            changed = True
    if changed:
        bak = backup_path(f"XAUUSD_{tf}.csv.bak-patch1")
        if not os.path.exists(bak):
            shutil.copy(path, bak)
        with open(path + ".tmp", "w", encoding="utf-8", newline="") as f:
            w = csv.DictWriter(f, ["datetime", *cols], extrasaction="ignore")
            w.writeheader()
            w.writerows(rows[k] for k in sorted(rows))
        os.replace(path + ".tmp", path)
    return ""


def keep_history(tf, bars):
    path = os.path.join(HOME_DIR, "history_utc", f"XAUUSD_{tf}.csv")
    if not os.path.exists(path):
        return ""
    cols = ("open", "high", "low", "close")
    if tf in ("1day", "1week", "1month"):
        with CSV_LOCK:
            return keep_days(tf, path, bars, cols)
    with CSV_LOCK:
        with open(path, "rb") as f:
            f.seek(max(0, os.path.getsize(path) - 400))
            tail = f.read()
        last = tail.decode().strip().splitlines()[-1].split(",")[0]
        rows = [(str(datetime.fromisoformat(b["datetime"]) - timedelta(hours=7)), b) for b in bars[:-1]]
        if not rows:
            return ""
        if rows[0][0] > last:
            return f"ข้อมูลย้อนหลัง {tf} ขาดช่วงหลัง {last} UTC"
        new = [[t] + [b[c] for c in cols] for t, b in rows if t > last]
        if new:
            bak = backup_path(f"XAUUSD_{tf}.csv.bak-patch1")
            if not os.path.exists(bak):
                shutil.copy(path, bak)
            with open(path, "a", newline="", encoding="utf-8") as f:
                if not tail.endswith(b"\n"):
                    f.write("\r\n")
                csv.writer(f).writerows(new)
    return ""


def summarize(values):
    today = datetime.now(timezone.utc).date().isoformat()
    bars = [b for b in values if b["datetime"][:10] <= today and not holiday(b["datetime"])]
    bars.sort(key=lambda b: b["datetime"])
    closed = [b for b in bars if b["datetime"][:10] < today]
    if not closed:
        raise ValueError("ไม่มีข้อมูลย้อนหลัง")
    closed = full_days(closed)
    periods = []
    for name, n in PERIODS:
        part = closed[-n:]
        periods.append({"name": name, "open": float(part[0]["open"]), "close": float(part[-1]["close"]),
                        "high": max(float(b["high"]) for b in part), "low": min(float(b["low"]) for b in part)})
    return {"periods": periods, "last": closed[-1]["datetime"][:10], "fetched": time.time(), "bars": bars}


def history(force, offline=False):
    cache = read_json(HISTORY, None)
    if offline:
        if cache:
            return cache
        raise ValueError("ยังไม่มีข้อมูลเก็บไว้ กดออนไลน์ก่อน 1 ครั้ง")
    if cache and not force and time.time() - cache["fetched"] < 900:
        return cache
    key = config()["key"]
    try:
        if not key:
            raise ValueError("ยังไม่มี key ไปที่ ตั้งค่า แล้วใส่ Twelve Data key")
        j = get_json("https://api.twelvedata.com/time_series?symbol=XAU/USD&interval=1day&outputsize=200",
                     {"Authorization": "apikey " + key})
        if j.get("status") == "error":
            raise ValueError("Twelve Data: " + j.get("message", "error"))
        data = summarize(j["values"])
        write_json(HISTORY, data)
        try:
            note = keep_history("1day", j["values"])
        except Exception as e:
            note = f"เก็บข้อมูลย้อนหลังไม่สำเร็จ ({e})"
        return {**data, "warning": note} if note else data
    except Exception as e:
        if cache:
            return {**cache, "warning": f"ใช้ข้อมูลเก่าถึง {cache['last']} ({e})"}
        raise


BARS = {}
TTL = {"1min": 115, "5min": 180, "15min": 180, "30min": 180, "1h": 180, "4h": 900, "1week": 21600, "1month": 21600}


OLD = {}


def old_rows(tf):
    path = os.path.join(HOME_DIR, "history_utc", f"XAUUSD_{tf}.csv")
    if not os.path.exists(path):
        return []
    mtime = os.path.getmtime(path)
    if tf not in OLD or OLD[tf][0] != mtime:
        with open(path, encoding="utf-8") as f:
            rows = list(csv.DictReader(f))
        for r in rows:
            if len(r["datetime"]) > 10:
                r["datetime"] = str(datetime.fromisoformat(r["datetime"]) + timedelta(hours=7))
        if tf == "1day":
            rows = [r for r in rows if not holiday(r["datetime"])]
        OLD[tf] = (mtime, rows)
    return OLD[tf][1]


def months(n, offline):
    rows = {r["datetime"][:7]: r for r in old_rows("1month")}
    try:
        rows.update({r["datetime"][:7]: r for r in intraday("1month", offline)["bars"]})
    except Exception:
        if not rows:
            raise
    out = {}
    for key in sorted(rows):
        r = rows[key]
        k = f"{key[:4]}-{(int(key[5:7]) - 1) // n * n + 1:02d}-01"
        if k not in out:
            out[k] = {**r, "datetime": k}
        else:
            b = out[k]
            b["high"] = max(b["high"], r["high"], key=float)
            b["low"] = min(b["low"], r["low"], key=float)
            b["close"] = r["close"]
    return list(out.values())


def intraday(tf, offline=False):
    if tf not in TTL:
        raise ValueError("timeframe ไม่ถูกต้อง")
    saved = os.path.join(HOME_DIR, f"bars_{tf}.json")
    if offline:
        bars = read_json(saved, None)
        if bars:
            return {"bars": bars}
        raise ValueError("TF นี้ยังไม่มีข้อมูลเก็บไว้ กดออนไลน์แล้วเปิดดู 1 ครั้ง")
    if tf in BARS and time.time() - BARS[tf][0] < TTL[tf]:
        return {"bars": BARS[tf][1], "gap": GAPS.get(tf, "")}
    try:
        key = config()["key"]
        if not key:
            raise ValueError("ยังไม่มี key ไปที่ ตั้งค่า")
        if time.time() < COOL[0]:
            raise ValueError("ติดลิมิต API รอถึง " + time.strftime("%H:%M", time.localtime(COOL[0])))
        j = get_json(f"https://api.twelvedata.com/time_series?symbol=XAU/USD&interval={tf}&outputsize=5000&timezone=Asia/Bangkok",
                     {"Authorization": "apikey " + key})
        if j.get("status") == "error":
            raise ValueError("Twelve Data: " + j.get("message", "error"))
        bars = sorted(j["values"], key=lambda b: b["datetime"])
        BARS[tf] = (time.time(), bars)
        write_json(saved, bars)
        try:
            note = keep_history(tf, bars)
        except Exception as e:
            note = f"เก็บข้อมูลย้อนหลังไม่สำเร็จ ({e})"
        GAPS[tf] = note
        return {"bars": bars, "gap": note}
    except Exception as e:
        msg = str(e)
        if "429" in msg or "API credits" in msg:
            now = time.time()
            COOL[0] = now + (86400 - now % 86400 if "for the day" in msg else 65)
        old = read_json(saved, None)
        if old:
            return {"bars": old, "warning": f"ใช้ข้อมูลเก่าถึง {old[-1]['datetime']} ({e})"}
        raise


COOL = [0]


DIFF_TRY = [0]


def log_diff(price, at):
    if time.time() - at > 60:
        return
    got = BARS.get("1min")
    if not got or time.time() - got[0] > 20:
        if time.time() - DIFF_TRY[0] < 900:
            return
        if got and time.time() - got[0] < TTL["1min"]:
            return
        DIFF_TRY[0] = time.time()
        intraday("1min")
        got = BARS.get("1min")
    if not got or time.time() - got[0] > 20:
        return
    bar = got[1][-1]
    path = os.path.join(HOME_DIR, "price_diff.csv")
    new = not os.path.exists(path)
    with open(path, "a", newline="", encoding="utf-8") as f:
        w = csv.writer(f)
        if new:
            w.writerow(["time", "gold_api", "twelve_close", "bar_time", "diff"])
        close = float(bar["close"])
        w.writerow([int(time.time()), price, close, bar["datetime"], round(price - close, 3)])


class Handler(BaseHTTPRequestHandler):
    def send(self, body, kind="application/json", code=200):
        if not isinstance(body, str):
            body = json.dumps(body, ensure_ascii=False)
        self.send_response(code)
        self.send_header("Content-Type", kind + "; charset=utf-8")
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(body.encode())

    def allowed(self):
        host_ok = self.headers.get("Host") in (f"127.0.0.1:{PORT}", f"localhost:{PORT}")
        return host_ok and self.headers.get("X-Gold") == "1"

    def do_GET(self):
        path, _, query = self.path.partition("?")
        if path == "/klinecharts.js":
            try:
                if not os.path.exists(LIB):
                    with urllib.request.urlopen(urllib.request.Request(LIB_URL, headers={"User-Agent": "Mozilla/5.0"}), timeout=30) as r:
                        code = r.read()
                    os.makedirs(HOME_DIR, exist_ok=True)
                    with open(LIB + ".tmp", "wb") as f:
                        f.write(code)
                    os.replace(LIB + ".tmp", LIB)
                with open(LIB, encoding="utf-8") as f:
                    return self.send(f.read(), "application/javascript")
            except Exception as e:
                return self.send(f"console.error({json.dumps(str(e))})", "application/javascript")
        if path == "/choco.ttf":
            with open(os.path.join(STATIC, "choco.ttf"), "rb") as f:
                data = f.read()
            self.send_response(200)
            self.send_header("Content-Type", "font/ttf")
            self.send_header("Cache-Control", "max-age=86400")
            self.end_headers()
            return self.wfile.write(data)
        if path == "/calendar.js":
            return self.send(f"window.CAL={json.dumps(calendar())};", "application/javascript")
        if not path.startswith("/api/"):
            name, kind = FILES.get(path, ("index.html", "text/html"))
            with open(os.path.join(STATIC, name), encoding="utf-8") as f:
                return self.send(f.read(), kind)
        if not self.allowed():
            return self.send({"error": "forbidden"}, code=403)
        try:
            offline = "offline=1" in query
            if path == "/api/price":
                if offline:
                    saved = read_json(PRICE, None)
                    if not saved:
                        raise ValueError("ยังไม่มีราคาเก็บไว้")
                    self.send(saved)
                else:
                    got = get_json("https://api.gold-api.com/price/XAU")
                    price = float(got["price"])
                    at = datetime.fromisoformat(got["updatedAt"].replace("Z", "+00:00")).timestamp()
                    last = read_json(PRICE, None)
                    if last and last["price"] == price:
                        at = min(at, last["time"])
                    data = {"price": price, "time": at}
                    write_json(PRICE, data)
                    try:
                        log_diff(price, at)
                    except Exception:
                        pass
                    self.send(data)
            elif path == "/api/history":
                data = history("force=1" in query, offline)
                self.send({**data, "bars": data["bars"][-132:]})
            elif path == "/api/toolmem":
                self.send({"mem": read_json(TOOLMEM, {})})
            elif path == "/api/drawings":
                self.send({"items": drawings()})
            elif path == "/api/bars":
                tf = query.split("&")[0].partition("=")[2]
                if tf in ("3month", "6month", "12month"):
                    self.send({"bars": months(int(tf[:-5]), offline)})
                else:
                    self.send(intraday(tf, offline))
            elif path == "/api/old":
                q = dict(urllib.parse.parse_qsl(query))
                rows = old_rows(q["tf"]) if q["tf"] in (*TTL, "1day") else []
                i = bisect.bisect_left(rows, q["before"], key=lambda r: r["datetime"].ljust(19) if len(r["datetime"]) > 10 else r["datetime"] + " 00:00:00")
                self.send({"bars": rows[max(0, i - 2000):i]})
            elif path == "/api/news":
                import news
                self.send(news.history(offline) if "history=1" in query else news.events(force="force=1" in query, offline=offline))
            elif path == "/api/thaigold":
                import thaigold
                self.send(thaigold.latest(offline))
            elif path == "/api/config":
                c = config()
                c["has_key"] = bool(c.pop("key"))
                self.send(c)
            else:
                self.send({"error": "not found"}, code=404)
        except Exception as e:
            self.send({"error": str(e)})

    def gh_sync(self):
        import base64, urllib.error
        keyfile = os.path.join(HOME_DIR, "ghsync.json")
        try:
            req = json.loads(self.rfile.read(int(self.headers["Content-Length"])))
            token = req.get("token") or read_json(keyfile, {}).get("token")
            if not token:
                return self.send({"need": True})
            url = "https://api.github.com/repos/YmlDeen/gold-data/contents/backup.json"
            head = {"Authorization": "Bearer " + token, "User-Agent": "gold"}
            def call(data=None):
                r = urllib.request.Request(url, data=data, headers=head, method="PUT" if data else "GET")
                with urllib.request.urlopen(r, timeout=20) as res:
                    return json.load(res)
            try:
                old = call()
            except urllib.error.HTTPError as e:
                if e.code != 404:
                    raise
                old = None
            if self.path == "/api/backup":
                items = read_json(DRAWINGS2, [])
                if not items:
                    return self.send({"msg": "ไม่มีเส้นให้สำรอง"})
                text = json.dumps({"drawings": items, "toolmem": read_json(TOOLMEM, {})}, ensure_ascii=False)
                body = {"message": "backup", "content": base64.b64encode(text.encode()).decode()}
                if old:
                    body["sha"] = old["sha"]
                call(json.dumps(body).encode())
                msg = "สำรองแล้ว %d เส้น" % len(items)
            else:
                if not old:
                    return self.send({"msg": "ยังไม่มีข้อมูลสำรอง"})
                data = json.loads(base64.b64decode(old["content"]))
                items = clean_drawings(data["drawings"])
                if os.path.exists(DRAWINGS2):
                    shutil.copy(DRAWINGS2, DRAWINGS2 + ".bak")
                write_json(DRAWINGS2, items)
                write_json(TOOLMEM, data.get("toolmem", {}))
                msg = "กู้คืนแล้ว %d เส้น" % len(items)
            write_json(keyfile, {"token": token})
            self.send({"msg": msg, "ok": True})
        except urllib.error.HTTPError as e:
            if e.code == 401 and os.path.exists(keyfile):
                os.remove(keyfile)
            self.send({"msg": "GitHub error %d" % e.code})
        except Exception as e:
            self.send({"msg": "ผิดพลาด: %s" % e})

    def do_POST(self):
        if self.path in ("/api/backup", "/api/restore") and self.allowed():
            return self.gh_sync()
        if self.path not in ("/api/config", "/api/drawings", "/api/toolmem") or not self.allowed():
            return self.send({"error": "forbidden"}, code=403)
        try:
            new = json.loads(self.rfile.read(int(self.headers["Content-Length"])))
            if self.path == "/api/toolmem":
                write_json(TOOLMEM, dict(new))
                return self.send({"ok": True})
            if self.path == "/api/drawings":
                items = clean_drawings(new)
                drawings()
                if os.path.exists(DRAWINGS2):
                    shutil.copy(DRAWINGS2, DRAWINGS2 + ".bak")
                    day = backup_path(f"drawings2.json.{date.today():%Y%m%d}.bak")
                    if not os.path.exists(day):
                        shutil.copy(DRAWINGS2, day)
                write_json(DRAWINGS2, items)
                return self.send({"ok": True})
            c = config()
            for k in DEFAULTS:
                if k in new and (k != "key" or new[k]):
                    c[k] = str(new[k])
            write_json(CONFIG, c)
            self.send({"ok": True})
        except Exception as e:
            self.send({"error": str(e)})

    def log_message(self, *args):
        pass


def main():
    try:
        server = ThreadingHTTPServer(("127.0.0.1", PORT), Handler)
    except OSError:
        print(f"port {PORT} ถูกใช้อยู่ ปิด gold ตัวเก่าด้วย Ctrl+C ก่อน")
        return
    print(f"gold ✓ {URL}  (หยุด: Ctrl+C)")
    if shutil.which("termux-open-url"):
        os.system(f"termux-open-url {URL}")
    else:
        webbrowser.open(URL)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nปิดแล้ว")


if __name__ == "__main__":
    main()
