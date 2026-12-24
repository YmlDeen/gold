gold: เอกสารส่งต่องาน (อัปเดต 24 ธ.ค. 2026)
===========================================

แอปดูกราฟ XAU/USD บนมือถือ (Termux, Xiaomi 11T Pro)
Python stdlib + HTML/CSS/JS, กราฟใช้ klinecharts 9.8.10
รัน: gold (หรือ python gold.py) แล้วเปิด http://127.0.0.1:8000

ไฟล์
----
- gold.py: server, API, cache JSON, ตรวจเส้นที่บันทึก (SHAPES)
- static/index.html, app.css, app.js
- check.py: ตรวจก่อน commit
- config.json: API key และค่าส่วนตัว

มีแล้ว
------
- กราฟแท่ง/เส้น, log scale, MA, EMA, RSI, MACD
- กราฟ 1D มีแท่งวันนี้ ส่วนแนวรับ/ต้านคิดจากแท่งที่ปิดแล้ว
- Market structure, FVG, Order Block
- วาด: เส้นแนวนอน, trendline, Fib ระดับแบบ MT5, Fib extension, กรอบ, channel, ray, ไม้บรรทัด
- แนวรับ/ต้าน, แผน Entry/SL/TP/lot

ยังไม่ยืนยันว่าทดสอบ
-------------------
Fib extension, log scale, กรอบ, channel, ray, MACD, กราฟเส้น, intraday cache fallback

ค้างอยู่ (เรียงตามลำดับ)
----------------------
- ป้ายนับคลื่น, ข้อความ, ลูกศร
- backup เส้นวาด
- ราคาหัวจอกับแท่งล่าสุดอัปเดตคนละจังหวะ
- memoize analyze
- แจ้งเตือนราคา, เทรดจำลอง, แอปบนหน้าจอโฮม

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
- intraday ดึงไม่ได้: ต้องใช้ cache พร้อมคำเตือน (ยังต้องตรวจโค้ด)

กติกาการทำงาน
-------------
- ตอบภาษาไทย ใช้ tech terms ภาษาอังกฤษ
- ให้ทีละคำสั่ง รอดูผลก่อนไปต่อ เริ่มด้วย cd ~/projects/gold
- ใน code block ห้ามมีเครื่องหมาย hash, เขียนไฟล์ด้วย heredoc
- เก็บงานใน ~/projects/ ห้ามใช้ /tmp
- find เป็น alias ของ fd ให้ใช้ command find
- id ใน HTML ผูกกับ app.js ก่อนเปลี่ยนต้องเช็ก
- รัน python check.py ก่อน commit
