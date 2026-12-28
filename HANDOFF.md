# HANDOFF (2026-12-28)

Repo: YmlDeen/gold · Dir: ~/projects/gold · รัน: gold (:8000)
APK: GitHub Actions apk, artifact gold-apk (:8765)
งานต่อไป: ROADMAP.md · ก่อนแก้ UI อ่าน DESIGN.md

## สถานะ
- ล่าสุด: 39eea2e TF wheel และจัดกลุ่มหน้าวาด วิเคราะห์ แผนเทรด (push แล้ว)
- ยังไม่ยืนยัน: APK, หน้าวาดส่วนล่าง, ป้าย PDH/PDL แบบมน
- news history: เช็คหลัง 2026-12-28 21:30 (เปิดกราฟ 15m ก่อน)

## Code
- UI ใหม่เป็น block ต่อท้าย static/app.js (ค้นด้วย marker เช่น wheel-v1, sheet-v2)
- static/news_rules.json ต้อง git add -f
- ไฟล์ใหม่นอก static/ android/ .github/ ต้อง git add เอง
- กุญแจเซ็น APK: ~/.gold-signing

## กติกา
- ไทย + tech terms อังกฤษ สั้น ทีละ 1 command
- ห้ามมีเครื่องหมาย hash ใน code block, ห้ามใช้ /tmp
- รัน python check.py ก่อน commit
- ห้าม commit config.json, cache, เส้นวาด, กุญแจ และห้ามใช้ gsave ถ้ามี untracked
- ตัวเลขต้องมาจาก data หรือการคำนวณ ข้อมูลเก่าต้องบอก
- ห้ามทำเส้นวาดเดิมหาย
