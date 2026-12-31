# gold

แอปดูกราฟ XAU/USD บนมือถือ Android ใช้งานผ่าน Termux หรือ APK

## ความสามารถ

- กราฟแท่งและเส้นหลาย timeframe พร้อม indicator
- เครื่องมือวาด: เส้น, Fib, คลื่น, รูปทรง
- โซนและโครงสร้าง: แนวรับ/ต้าน, Supply/Demand, FVG, Order Block
- คิด lot, ไม้ทดลอง, Replay ซ้อมเทรด
- ข่าว USD พร้อมนับถอยหลัง และแจ้งเตือนราคา

## รันใน Termux

    python gold.py

เปิด http://127.0.0.1:8000 แล้วใส่ Twelve Data key ในหน้าตั้งค่า

## APK

GitHub Actions workflow `apk` สร้าง artifact `gold-apk`
ข้อมูลในแอปแยกจาก Termux

## โครงสร้าง

- `gold.py` server และ API
- `news.py` ข่าว
- `static/` หน้าเว็บ
- `android/` แอป WebView + Chaquopy
- `check.py` ตรวจก่อน commit

## เอกสาร

- [HANDOFF.md](HANDOFF.md) สถานะ งานต่อไป และกติกา
- [DESIGN.md](DESIGN.md) แนวทาง UI

เมนู
----

- Draw: Favorites, Lines, Shapes, Fib, Elliott Wave, Harmonic, Trade Plan, Style (☰ = Object Tree)
- Analysis: On Chart, Sub Chart, Price Action, SMC, ICT, Chart Type, Indicator Set
- Trade Plan: Lot Calc, Practice & History, News, Paper Trade
- Settings: Lines, Chart Info, Chart Control, Screen, Price Alert, API & Risk, Data Transfer
