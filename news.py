import csv, json, os, threading, time, urllib.request
from datetime import datetime, timezone, timedelta

URL = "https://nfs.faireconomy.media/ff_calendar_thisweek.json"
CACHE = os.path.join(os.environ.get("GOLD_HOME") or os.path.dirname(os.path.abspath(__file__)), "news_cache.json")
TH = timezone(timedelta(hours=7))
HOME = os.path.dirname(CACHE)
HIST = os.path.join(HOME, "news_history.json")
LOCK = threading.RLock()

def read(path, default):
    try:
        with open(path, encoding="utf-8") as f:
            return json.load(f)
    except (OSError, ValueError):
        return default

def write(path, data):
    with LOCK:
        with open(path + ".tmp", "w", encoding="utf-8") as f:
            json.dump(data, f, ensure_ascii=False)
        os.replace(path + ".tmp", path)

def thai(s):
    return datetime.fromisoformat(s).astimezone(TH)

def remember(data):
    with LOCK:
        merge(data)

def merge(data):
    saved = read(HIST, {})
    for e in data:
        if e["country"] == "USD" and e["impact"] != "Holiday":
            when = thai(e["date"]).isoformat()
            key = when + "|" + e["title"]
            saved[key] = {**saved.get(key, {}), **e, "date": when}
    write(HIST, saved)

def bars():
    out = {}
    path = os.path.join(HOME, "history_utc", "XAUUSD_15min.csv")
    if os.path.exists(path):
        with open(path, encoding="utf-8") as f:
            for r in csv.DictReader(f):
                out[str(datetime.fromisoformat(r["datetime"]) + timedelta(hours=7))] = r
    for r in read(os.path.join(HOME, "bars_15min.json"), []):
        out[r["datetime"]] = r
    return out

def history(offline=False):
    load(offline=offline)
    with LOCK:
        return past_events()

def past_events():
    saved = read(HIST, {})
    prices = bars()
    last = max(prices, default="")
    now = datetime.now(TH)
    changed = False
    for e in saved.values():
        t = datetime.fromisoformat(e["date"])
        start = t.replace(minute=t.minute // 15 * 15, tzinfo=None)
        for name, minutes in (("m15", 15), ("m60", 60)):
            end = str(start + timedelta(minutes=minutes - 15))
            first = str(start)
            if name not in e and first in prices and end in prices and last > end:
                e[name] = round(float(prices[end]["close"]) - float(prices[first]["open"]), 2)
                changed = True
    if changed:
        write(HIST, saved)
    past = [e for e in saved.values() if datetime.fromisoformat(e["date"]) < now]
    return {"events": sorted(past, key=lambda e: e["date"], reverse=True)}

def load(force=False, offline=False):
    if offline:
        old = not os.path.exists(CACHE) or time.time() - os.path.getmtime(CACHE) >= 3600
        return read(CACHE, []), old
    fresh = os.path.exists(CACHE) and time.time() - os.path.getmtime(CACHE) < (300 if force else 3600)
    if not fresh:
        try:
            req = urllib.request.Request(URL, headers={"User-Agent": "gold-app"})
            with urllib.request.urlopen(req, timeout=15) as r:
                data = json.load(r)
            write(CACHE, data)
            remember(data)
            return data, False
        except (OSError, ValueError):
            if not os.path.exists(CACHE):
                return [], True
    with open(CACHE) as f:
        return json.load(f), not fresh

def events(currencies=("USD",), force=False, offline=False):
    data, stale = load(force, offline)
    remember(data)
    out = []
    for e in data:
        if e["country"] in currencies:
            t = datetime.fromisoformat(e["date"]).astimezone(TH)
            out.append({**e, "date": t.isoformat()})
    fetched = os.path.getmtime(CACHE) if os.path.exists(CACHE) else 0
    return {"stale": stale, "fetched": fetched, "events": out}

if __name__ == "__main__":
    res = events()
    print("stale:", res["stale"])
    for e in res["events"]:
        print(e["date"][5:16].replace("T", " "), e["impact"], e["title"], e["forecast"] or "-", e["previous"] or "-")
