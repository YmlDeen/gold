import os, sys, tempfile

os.environ["GOLD_HOME"] = tempfile.mkdtemp()
sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))
import thaigold

good = {"date": "01/01/2570", "time": "09:01", "bar": {"buy": 57600.0, "sell": 57800.0}, "orn": {"buy": 56440.68, "sell": 58600.0}}

def down():
    raise OSError("offline")

thaigold.fetch = down
try:
    thaigold.latest()
    raise AssertionError("ต้อง error เมื่อไม่มีข้อมูล")
except ValueError:
    pass
thaigold.fetch = lambda: {**good, "fetched": 0}
assert thaigold.latest()["stale"] is False
thaigold.fetch = down
assert thaigold.latest()["stale"] is True
print("test thaigold ผ่าน")
