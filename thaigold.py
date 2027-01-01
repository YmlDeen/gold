import json, os, time, urllib.request

URL = "https://api.chnwt.dev/thai-gold-api/latest"
CACHE = os.path.join(os.environ.get("GOLD_HOME") or os.path.dirname(os.path.abspath(__file__)), "thaigold.json")

def read():
    try:
        with open(CACHE, encoding="utf-8") as f:
            return json.load(f)
    except (OSError, ValueError):
        return None

def fetch():
    req = urllib.request.Request(URL, headers={"User-Agent": "gold-app"})
    with urllib.request.urlopen(req, timeout=15) as r:
        res = json.load(r)["response"]
    p = res["price"]
    num = lambda s: float(s.replace(",", ""))
    return {"date": res["update_date"], "time": res["update_time"],
            "bar": {"buy": num(p["gold_bar"]["buy"]), "sell": num(p["gold_bar"]["sell"])},
            "orn": {"buy": num(p["gold"]["buy"]), "sell": num(p["gold"]["sell"])},
            "fetched": time.time()}

def latest(offline=False):
    saved = read()
    if saved and not offline and time.time() - saved["fetched"] < 300:
        return {**saved, "stale": False}
    if not offline:
        try:
            data = fetch()
            with open(CACHE + ".tmp", "w", encoding="utf-8") as f:
                json.dump(data, f, ensure_ascii=False)
            os.replace(CACHE + ".tmp", CACHE)
            return {**data, "stale": False}
        except (OSError, ValueError, KeyError, TypeError, AttributeError):
            pass
    if not saved:
        raise ValueError("ดึงราคาทองไทยไม่ได้")
    return {**saved, "stale": True}
