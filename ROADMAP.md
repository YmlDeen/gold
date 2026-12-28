ROADMAP (อัปเดต 2026-12-28)
===========================
commit หลายงานก่อน แล้วค่อย build

ตอนนี้
------
0. Design รอบ 3: font บนตัวกราฟ (canvas) แกนราคา เวลา ชื่อตลาด ผ่าน kc.setStyles และ ctx.font
1. รวม block ต่อท้าย app.js และลบ code ตาย (branch แยก) รวม code SMC และ SD เดิมที่ไม่ได้ใช้

ถัดไป
-----
3. แจ้งเตือนข่าวใน APK แม้ปิดจอ (ส่วนราคาเสร็จแล้ว)
4. news actual: กรอกเอง และ backfill จาก previous
5. วัดส่วนต่างราคา gold-api กับ Twelve Data จาก price_diff.csv

ไว้ทีหลัง
---------
6. backtest lab (มี backtest.js สำหรับโซน SD แล้ว)
7. ย้ายข้อมูลและ journal เข้า sqlite3
8. รวมปฏิทินวันหยุดฝั่ง JS กับ Python

พักไว้
------
- ช่องว่าง 14-17 เม.ย. 2025: API ไม่ส่งข้อมูลให้
