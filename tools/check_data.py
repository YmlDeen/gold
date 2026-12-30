import csv, os
from datetime import datetime, timezone
import sys
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from gold import EARLY_CLOSE, HOLIDAYS, THIN_DAYS

STEP = {"1min": 1, "5min": 5, "15min": 15, "30min": 30, "1h": 60, "4h": 240}
SKIP = {*HOLIDAYS, *EARLY_CLOSE, *THIN_DAYS}
now = datetime.now(timezone.utc).replace(tzinfo=None)

for tf, minutes in STEP.items():
    path = f"history_utc/XAUUSD_{tf}.csv"
    if not os.path.exists(path):
        print(tf, "ไม่มีไฟล์")
        continue
    with open(path, encoding="utf-8") as f:
        rows = list(csv.DictReader(f))
    keys = [r["datetime"] for r in rows]
    bad = 0
    for r in rows:
        o, h, l, c = (float(r[k]) for k in ("open", "high", "low", "close"))
        bad += not (l <= min(o, c) and h >= max(o, c))
    gaps = []
    for a, b in zip(keys, keys[1:]):
        x, y = datetime.fromisoformat(a), datetime.fromisoformat(b)
        d = (y - x).total_seconds() / 60
        if d > max(minutes * 3, 180) and x.weekday() < 4 and x.strftime("%m-%d") not in SKIP:
            gaps.append((a, b))
    age = (now - datetime.fromisoformat(keys[-1])).days
    print(f"{tf}: {len(rows)} แท่ง ถึง {keys[-1]} ({age} วันก่อน) ซ้ำ {len(keys) - len(set(keys))} เรียงผิด {keys != sorted(keys)} OHLC ผิด {bad} ช่องว่าง {len(gaps)}")
    for a, b in gaps[-3:]:
        print("   ", a, "->", b)
