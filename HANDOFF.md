gold: เอกสารส่งต่องาน (อัปเดต 26 ธ.ค. 2026)
===========================================

แอปดูกราฟ XAU/USD บนมือถือ (Termux, Xiaomi 11T Pro)
Python stdlib + HTML/CSS/JS, กราฟใช้ klinecharts 9.8.10
รัน: gold (หรือ python gold.py) แล้วเปิด http://127.0.0.1:8000

ไฟล์
----
- gold.py: server, API, cache JSON, ตรวจเส้นที่บันทึก (SHAPES)
- static/index.html, app.css, app.js
- static/sw.js, manifest.json, icon.svg: แอปบนหน้าจอโฮม, notification
- check.py: ตรวจก่อน commit
- config.json: API key และค่าส่วนตัว

มีแล้ว
------
- กราฟแท่ง/เส้น, log scale, MA, EMA, RSI, MACD
- กราฟ 1D มีแท่งวันนี้ ส่วนแนวรับ/ต้านคิดจากแท่งที่ปิดแล้ว
- Market structure, FVG, Order Block, Supply/Demand, ชื่อแท่งเทียน
- วาด: เส้นแนวนอน, trendline, Fib ระดับแบบ MT5, Fib extension, กรอบ, channel, ray, ไม้บรรทัด, Elliott 0-5
- เส้นตามบทบาท (ยอม, TP, แนว, โซน), magnet, แว่นขยาย
- แนวรับ/ต้าน, แผน Entry/SL/TP/lot, คิด lot โดยลากเส้น
- สถานะราคา, กรองวันหยุด
- แถบวาดและเมนูแบ่ง tab, ปุ่มสูงอย่างน้อย 44px
- memoize analyze, supply/demand, patterns
- บันทึก/ใช้ชุด indicator
- แจ้งเตือนราคา, ไม้ทดลอง, notification, แอปบนหน้าจอโฮม

ยังไม่ยืนยันว่าทดสอบ
-------------------
ตรวจ SL/TP ย้อนหลัง, เตือนราคาค้างตอนตลาดเปิด,
Elliott, ชุด indicator, ไม้ทดลอง, notification, แอปบนหน้าจอโฮม, คิด lot แบบลาก, Fib extension, log scale, กรอบ, channel, ray, MACD, กราฟเส้น, intraday cache fallback

ค้างอยู่ (เรียงตามลำดับ)
----------------------
- ข้อความ, ลูกศร
- ราคาหัวจอกับแท่งล่าสุดอัปเดตคนละจังหวะ
- ปรับ UX/UI

ห้ามเกิด
--------
- ห้าม commit config.json, cache, เส้นวาด
- ห้ามแสดงตัวเลขที่ไม่ได้มาจากข้อมูลหรือการคำนวณ
- ห้ามแสดงข้อมูลเก่าโดยไม่บอกว่าเก่า
- ห้ามทำเส้นวาดเดิมของผู้ใช้หาย
- ปุ่มสูงอย่างน้อย 44px, contrast อย่างน้อย 4.5:1

ข้อมูลหายหรือผิดปกติ
-------------------
- ดึงข้อมูลรายวันไม่ได้: ใช้ cache พร้อมคำเตือน
- offline และไม่มี cache: บอกให้ออนไลน์ก่อน 1 ครั้ง
- ไม่มี key: บอกให้ไปใส่ที่ตั้งค่า
- intraday ดึงไม่ได้: ใช้ cache พร้อมคำเตือน

กติกาการทำงาน
-------------
- ตอบภาษาไทย ใช้ tech terms ภาษาอังกฤษ
- ให้ทีละคำสั่ง รอดูผลก่อนไปต่อ เริ่มด้วย cd ~/projects/gold
- ใน code block ห้ามมีเครื่องหมาย hash, เขียนไฟล์ด้วย heredoc
- เก็บงานใน ~/projects/ ห้ามใช้ /tmp
- find เป็น alias ของ fd ให้ใช้ command find
- id ใน HTML ผูกกับ app.js ก่อนเปลี่ยนต้องเช็ก
- รัน python check.py ก่อน commit

## Android APK
- โครง: `android/` (WebView + Chaquopy) รัน `gold.py` ที่พอร์ต 8765 ข้อมูลอยู่ใน files ของแอพ แยกจาก Termux
- ทดสอบก่อน: `python gold.py` แล้วเปิด 127.0.0.1:8000
- ปล่อยเวอร์ชัน: `./release.sh "ข้อความ"` (เวอร์ชัน = 1.<เลข run>)
- กุญแจเซ็น: `~/.gold-signing` ห้าม commit
- ไฟล์ใหม่ที่อยู่นอก static/ android/ .github/ ต้อง `git add` เอง

## บันทึก 2026-12-26
- แก้ view 1M หายบางเดือน: regex กรองวันหยุด `h$` ไปจับ `1month` เปลี่ยนเป็น `(min|[0-9]h)$`
- เพิ่ม `1month` ใน step map ของ `tick()` ให้แท่งเดือนขยับตามราคา
- `HOME_DIR` ใน gold.py อ่านจาก env `GOLD_HOME` (แอพ Android ใช้)
- ก๊อปข้อมูลเข้าแอพผ่าน wireless ADB: `tar ... | adb exec-in run-as com.ymldeen.gold tar -xf - -C files`
- ยังไม่ทดสอบ: ราคา live บนแท่งเดือน, แจ้งเตือนราคาในแอพ
- ยังไม่ได้ทำ: แจ้งเตือนตอนปิดแอพ (ต้องมี background service)
- ปรับภายหลัง: GitHub Actions เตือน Node 20 / setup-java v4 deprecated
Read DESIGN.md before any UI change.

Session 2026-12-29 (branch feature/draw-sheet ยังไม่ merge เข้า main)

Workflow
- ตอบภาษาไทย ใช้ศัพท์ tech ภาษาอังกฤษ
- ส่งเป็นคำสั่งให้รันใน Termux เลย ไม่ต้องสร้างไฟล์ดาวน์โหลด
- ทีละคำสั่ง เริ่มด้วย cd ~/projects/gold
- code block ห้ามมีอักขระ hash
- แก้ไฟล์ด้วย heredoc แล้ว commit และรัน python check.py
- ทดสอบบนมือถือแล้วส่ง screenshot กลับ

ทำแล้ว
- Fib preset (NeoWave เป็นหลัก) และหน้าตั้งค่า Fib
- RSI Div (กราฟล่าง) และ Super (บนกราฟราคา) เปิดปิดจากเมนูวิเคราะห์
- ลากปรับขนาดกราฟ กดสองทีย่อขยาย ลากแถบเวลา จำ zoom และ timeframe
- โค้ดใหม่ส่วนใหญ่ต่อท้าย static/app.js

ต้องเทสต์ก่อน merge
- ลากปรับขนาดกราฟ และทิศการลากแถบเวลา
- indicator และ timeframe กลับมาหลังรีเฟรช
