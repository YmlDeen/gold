# HANDOFF (2026-12-28)

Repo: YmlDeen/gold · Dir: ~/projects/gold · รัน: gold (:8000)
APK: GitHub Actions apk, artifact gold-apk (:8765)
งานต่อไป: ROADMAP.md · ก่อนแก้ UI อ่าน DESIGN.md

## สถานะ
- ล่าสุด: 773b947 แก้เส้นใหม่ไม่บันทึก และ full screen ใน APK (ทดสอบผ่าน)
- ยังไม่ยืนยัน: หน้าวาดส่วนล่าง (ตัวช่วย, แก้ไข)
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

เริ่มแชทใหม่
- แนบ gold.zip (สร้างด้วย git archive) และ TERMUX.md
- อ่าน HANDOFF, ROADMAP, DESIGN ก่อน
- zip เป็น snapshot: ให้รัน git status และ git log ก่อนแก้

คำสั่ง
- เปิดหรือปิด server: gold (สลับกัน)
- ตรวจ: python check.py
- บันทึก: git commit -am "ข้อความ" และ git push (ไม่ build)
- build APK: gh workflow run apk
- build และลงเครื่อง: ./release.sh "ข้อความ"
- แพ็กโค้ด: git archive HEAD -o ~/storage/downloads/gold.zip

บทเรียน
- เทสต์บน localhost:8000 (ค่าใหม่ ไม่มี localStorage เดิม) ด้วย
- ชื่อตัวแปรใน block ต่อท้าย app.js ห้ามชนของเดิม
- เทสต์เส้นใหม่: ต้องขึ้น บันทึกแล้ว และ reload ไม่หาย
