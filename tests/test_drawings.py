import pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent))
import gold

line = {"type": "segment", "pts": [{"t": 1, "v": "4000"}, {"t": None, "v": 4001}]}
out = gold.clean_drawings([{**line, "color": "red", "text": "x" * 99, "lock": 1, "junk": 1}])[0]
assert out["pts"] == [{"t": 1, "v": 4000.0}, {"t": None, "v": 4001.0}]
assert "color" not in out and "junk" not in out
assert len(out["text"]) == 60 and out["lock"] is True
for bad in ({**line, "pts": line["pts"][:1]}, {**line, "type": "nope"}):
    try:
        gold.clean_drawings([bad])
    except (ValueError, KeyError):
        continue
    raise AssertionError(bad)
print("test drawings ผ่าน")
