gold: เอกสารส่งต่องาน
=====================

แอปดูกราฟ XAU/USD ใช้บนมือถือ (Termux, Xiaomi 11T Pro)
Backend เป็น Python stdlib ล้วน, frontend เป็น HTML/CSS/JS, กราฟใช้ klinecharts 9.8.10
รัน: python gold.py แล้วเปิด http://127.0.0.1:8000

ไฟล์
----
- gold.py: HTTP server, ดึงราคาและแท่งเทียน, cache เป็น JSON
- static/index.html: โครงหน้าจอ
- static/app.css: dark theme
- static/app.js: กราฟ, indicator, เครื่องมือวาด, แนวรับ/ต้าน, คิด lot
- config.json: API key และค่าส่วนตัว (ห้าม commit)

หน้าจอ
------
- บน: ราคา XAU/USD, จุดสถานะ online/offline, ปุ่มเมนูรูปเฟือง
- กลาง: กราฟ, เครื่องมือวาดลอยด้านซ้าย
- ล่าง: timeframe (1m ถึง 1M, กดค้างเพื่อปักดาว), วาด, เต็มจอ
- เมนูเฟือง: กราฟ, Indicator, แสดงบนกราฟ, วางแผน, ย้อนหลัง, ตั้งค่า

API
---
/api/price, /api/history, /api/bars?tf=, /api/drawings, /api/config
ต้องส่ง header X-Gold: 1 และเรียกจาก localhost

มีแล้ว
------
กราฟแท่ง/เส้น, MA 20/50, EMA 9/21, RSI 14, MACD
เส้นแนวนอน, trendline, Fibonacci, ไม้บรรทัด, undo/redo
แนวรับ/ต้าน พร้อมแผน Entry/SL/TP/lot
ยังไม่ได้ยืนยันว่าทดสอบ: กราฟเส้น, MACD, จอแนวนอน

แผนต่อ
------
1. Market structure แล้วตามด้วย SMC (ต้องนิยาม swing high/low ก่อน)
2. เครื่องมือวาดขั้นสูง
3. แจ้งเตือน, เทรดจำลอง, แอปบนหน้าจอโฮม

กติกาการทำงาน
-------------
- ตอบภาษาไทย ใช้ tech terms ภาษาอังกฤษ
- ให้ทีละคำสั่ง รอดูผลก่อนไปต่อ
- ใน code block ห้ามมีเครื่องหมายสี่เหลี่ยม (hash), เขียนไฟล์ด้วย heredoc
- เก็บงานใน ~/projects/ ห้ามใช้ /tmp
- เครื่องนี้ find เป็น alias ของ fd ให้ใช้ command find
- id ใน HTML ผูกกับ app.js ก่อนเปลี่ยนต้องเช็ก

สิ่งที่อยากให้ช่วย
------------------
เสนอไอเดียใหม่ด้าน UI และ feature ที่เหมาะกับจอมือถือ
พร้อมบอกว่าควรทำอะไรก่อนและเพราะอะไร
