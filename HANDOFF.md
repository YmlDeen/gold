# HANDOFF (2026-12-28)

Repo: YmlDeen/gold · Dir: ~/projects/gold · รัน: gold (:8000)
APK: GitHub Actions apk, artifact gold-apk (:8765)
งานต่อไป: ROADMAP.md · ก่อนแก้ UI อ่าน DESIGN.md

## สถานะ
- งานถึง ad3eeb9 (2026-12-28): แนวรับ/ต้าน, เครื่องมือคลื่น, crosshair กดค้าง, แม่เหล็ก, นับถอยหลัง, พักเมื่อติดลิมิต
- หน้าต่างแผน 2 คอลัมน์ 75vh, หัวหน้าต่างโปร่ง, ภาพวาดใช้ลาย Gyroid
- Replay: ปุ่ม 2 แถว, ถอยแท่ง (เฉพาะก่อนเปิดไม้), 5 ความเร็ว, พรีวิวจุดเริ่ม ผู้ใช้ลองแล้วผ่าน
- ยังไม่ได้ยืนยันแยกบนเครื่อง: crosshair กดค้าง, จำสวิตช์เลื่อนกราฟ, พักเมื่อติดลิมิต
- งานหลัง 5cbe2be ยังไม่อยู่ใน APK
- ต่อจาก 1595bbb (ยังไม่ build APK): ปุ่ม 44px, smoke.js (check.py เรียกให้), backtest.js, แก้บั๊กตอนเปิดแอป, ลบ code ตาย
- backtest โซน SD 15min และ 1h (เข้าตอนแตะครั้งแรก): ภาพรวมไม่ดีกว่าสุ่ม
- Design เป้าหมาย: ทั้งแอปเป็นชุดเดียวกัน รอบ 1 ใช้ font IBM Plex Sans Thai, รอบ 2 รวม style ของ sheet (block sheet-unify ท้าย app.css) เช็ก git log ว่า commit แล้ว
- รอบ 2 ยังไม่ได้ดูภาพหน้าแผนเทรด
- ลากหน้าต่างลงเพื่อปิด และจัดปุ่มหน้าวิเคราะห์ให้เต็มแถว ยังไม่ได้ลองบนเครื่อง
- รอบ 3: font บน canvas ใช้ค่า FONT ต้นไฟล์ app.js ยังไม่ได้ดูภาพบนเครื่อง
- ผู้ใช้ยืนยันว่าผ่านทั้งหมด (2026-12-28), code commit 1595bbb
- หลังจากนั้น (ยังไม่ build APK): ปุ่ม 44px, smoke.js (check.py เรียกให้), backtest.js, แก้บั๊กตอนเปิดแอป, ลบ code ตาย
- backtest โซน SD 15min และ 1h (เข้าตอนแตะครั้งแรก): ภาพรวมไม่ดีกว่าสุ่ม
- APK run ล่าสุด (เลข, commit, ผล): 23 5cbe2be success
- แจ้งเตือนราคาตอนปิดจอผ่าน 4 ข้อ
- legend indicator ชิดใต้หัวจอ
- หน้าวิเคราะห์จัดกลุ่ม: SMC (ob brk fvg struct liq pdz), ICT (kz sbul sweep ote nyo pdhl), Price Action / Supply & Demand
- อัปเกรดแล้ว: ชื่อแท่ง, โครงสร้าง, แนวรับ/ต้าน, Demand/Supply, EQH/EQL
- ดาวและโซนเป็นกฎที่ตั้งเอง ยังไม่ได้ backtest

## Code
- logic: patterns, structure, findSweeps, blocks, sdAll (static/app.js)
- วาด: add(...) ใน registerExtra และ ind(...) ใน initChart
- block ท้ายไฟล์: srz-v1, ui-scan2
- static/news_rules.json ต้อง git add -f
- ไฟล์ใหม่นอก static/ android/ .github/ ต้อง git add เอง
- กุญแจเซ็น APK: ~/.gold-signing

## กติกา
- ไทย + tech terms อังกฤษ สั้น ทีละ 1 command
- ส่งการแก้ code เป็น block วางรันทีเดียว ไม่ส่งเป็นไฟล์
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
- build แล้วโหลดเอง (ใช้เน็ตมือถือได้): git push && gh workflow run apk แล้วโหลด gold-apk จาก GitHub Actions
- build และลงเครื่องอัตโนมัติ (ต้องต่อ WiFi): ./release.sh "ข้อความ"
- commit สะสมหลายงานก่อน build และ build เมื่อสั่งเท่านั้น
- แพ็กโค้ด: git archive HEAD -o ~/storage/downloads/gold.zip

บทเรียน
- patch ที่ลบช่วง code ต้องเช็กว่าไม่ลบฟังก์ชันอื่น (findSweeps เคยหายจนกราฟค้าง)
- node --check ไม่พอ ต้องลองเรียก draw ของ indicator ด้วย
- เทสต์บน localhost:8000 (ค่าใหม่ ไม่มี localStorage เดิม) ด้วย
- ชื่อตัวแปรใน block ต่อท้าย app.js ห้ามชนของเดิม
- เทสต์เส้นใหม่: ต้องขึ้น บันทึกแล้ว และ reload ไม่หาย

font: ใช้ Choco cooky (ผู้ใช้อนุมัติแล้ว ห้ามเปลี่ยน) และจัดขนาดหน้าต่างกับปุ่มให้เท่ากันแล้ว ยังไม่ได้ดูบนเครื่อง
