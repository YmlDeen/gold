import csv, json, re, time, pathlib, datetime as dt, urllib.request, urllib.parse, urllib.error

def walk(o, name=""):
    if isinstance(o, dict):
        for k, v in o.items():
            yield from walk(v, f"{name}.{k}")
    elif isinstance(o, list):
        for v in o:
            yield from walk(v, name)
    else:
        yield name.lower(), str(o)

found = [(n, v) for n, v in walk(json.load(open("config.json"))) if re.fullmatch(r"[0-9a-fA-F]{32}", v)]
found.sort(key=lambda x: "twelve" not in x[0])
if not found:
    raise SystemExit("ไม่พบ API key ใน config.json")
KEY = found[0][1]

def ago(days):
    return (dt.date.today() - dt.timedelta(days=days)).isoformat()

PLAN = [("1month", ""), ("1week", ""), ("1day", ""), ("4h", ""),
        ("1h", ago(3650)), ("30min", ago(1825)), ("15min", ago(1095)), ("5min", ago(180))]
COLS = ["datetime", "open", "high", "low", "close"]
OUT = pathlib.Path("history_utc")
OUT.mkdir(exist_ok=True)
used = 0

def fetch(iv, end):
    global used
    q = dict(symbol="XAU/USD", interval=iv, outputsize=5000, timezone="UTC", apikey=KEY)
    if end:
        q["end_date"] = end
    for _ in range(3):
        if used >= 600:
            raise SystemExit("ครบ 600 คำขอ พรุ่งนี้รันซ้ำ")
        time.sleep(9)
        used += 1
        try:
            with urllib.request.urlopen("https://api.twelvedata.com/time_series?" + urllib.parse.urlencode(q), timeout=60) as r:
                d = json.load(r)
        except urllib.error.HTTPError as e:
            d = {"status": "error", "code": e.code, "message": e.reason}
        if d.get("status") != "error":
            return d.get("values", [])
        code, msg = d.get("code"), d.get("message", "")
        if code == 404 or "No data" in msg:
            return []
        if code != 429:
            raise SystemExit(f"API error {code}: {msg}")
        time.sleep(60)
    raise SystemExit("ติด rate limit ลองใหม่ทีหลัง")

for iv, start in PLAN:
    path = OUT / f"XAUUSD_{iv}.csv"
    rows = {}
    if path.exists():
        with path.open() as f:
            rows = {r["datetime"]: r for r in csv.DictReader(f)}
    end = None
    resumed = bool(rows)
    while True:
        before = len(rows)
        for v in fetch(iv, end):
            if v["datetime"] >= start:
                rows[v["datetime"]] = {c: v[c] for c in COLS}
        if not rows:
            break
        with path.open("w", newline="") as f:
            w = csv.DictWriter(f, COLS)
            w.writeheader()
            w.writerows(rows[k] for k in sorted(rows))
        oldest = min(rows)
        print(f"{iv}: {len(rows)} แท่ง ย้อนถึง {oldest}", flush=True)
        if len(rows) == before and not (resumed and end is None):
            break
        if start and oldest[:10] <= (dt.date.fromisoformat(start) + dt.timedelta(days=5)).isoformat():
            break
        end = oldest
