# HANDOFF: Elliott Wave

แท็บ Elliott Wave มีสองส่วน: Principle และ NeoWave (กฎคนละชุด ห้ามใช้ปนกัน)

## 1. Principle (แนว Frost & Prechter)

### เครื่องมือในแอป
- Impulse 1-5: เช็กกฎ 3 ข้อ
- Leading / Ending Diagonal: เช็กคลื่น 2 และ 3
- Correction ABC, Double WXY, Triple WXYXZ, Triangle ABCDE: วางจุดและป้าย
- Principle B / Principle C: เส้น Fib เปลี่ยนสีเมื่อราคาแตะ

### กฎหลัก Impulse
- คลื่น 2 ไม่ย้อนเกินจุดเริ่มคลื่น 1
- คลื่น 3 ไม่สั้นที่สุดใน 1, 3, 5
- คลื่น 4 ไม่เข้าเขตคลื่น 1 (ยกเว้น Diagonal)

### ค่าที่ Principle B ใช้จำแนก (เกณฑ์ของแอป ไม่ใช่กฎตายตัว)
- ถึง 78.6%: Zigzag
- ต่ำกว่า 90%: ก้ำกึ่ง
- ถึง 105%: Regular Flat
- เกิน 105%: Expanded / Running

## 2. NeoWave

### เครื่องมือในแอป
- Impulse, Correction ABC, Triangle: เช็กกฎอัตโนมัติ
- Diametric A-G: เช็กกฎ และมีกรอบคาดขาถัดไป
- Symmetrical A-I: วางจุดและป้าย ยังไม่เช็กกฎ
- NeoWave B / NeoWave C

### สเปกจาก NEOWAVE.md เดิม (ยังทำไม่ครบทุกข้อ)

### HANDOFF: กลุ่ม Fibonacci + NeoWave

#### 0. งาน
- แยกกลุ่ม Fib และ NeoWave ออกจากเครื่องมือวาดอื่น
- แท็บ NeoWave: โมโนเวฟ | อิมพัลส์ | แก้ตัว | สามเหลี่ยม | ผสม | ยืนยัน
- เลือกแพทเทิร์น > วางจุด > เช็กกฎอัตโนมัติ ผ่าน/ไม่ผ่าน/รอ พร้อมตัวเลขจริงและจุด invalidation
- ป้ายห้ามทับกัน โซนแสดงเฉพาะชุดที่เลือก รายละเอียดอยู่ในแผงพับได้
- ภาษาไทย ใช้บนมือถือ เน้นเสถียร ห้ามทำภาพวาดเดิมหาย
- อ่าน HANDOFF.md, DESIGN.md และสำรอง drawings ก่อนแก้
- กฎอยู่ในไฟล์ rules แยกจาก UI พร้อมเทส

#### 1. โมโนเวฟ
- plot ด้วย high/low ตามลำดับเวลาจริง
- Neutrality: ช่วงแกว่งออกข้างอาจนับรวมหรือแยกคลื่น ให้เลือกแบบที่สอดคล้องทั้งชุด
- Proportion: สเกลราคา/เวลาต้องคงที่
- Similarity & Balance: คลื่นระดับเดียวกันที่ติดกัน ต้องมีราคาหรือเวลาอย่างน้อย 1/3 ของกัน
- คลื่นติดกัน 3 ตัวไม่ควรใช้เวลาเท่ากันทั้งหมด
- Retracement Rule จาก m2/m1:
  R1 <38.2 | R2 38.2 ถึง <61.8 | R3 ประมาณ 61.8 | R4 >61.8 ถึง <100
  R5 100 ถึง <161.8 | R6 161.8 ถึง 261.8 | R7 >261.8
- Condition ย่อยดูจาก m0/m1 (แต่ละ Rule แบ่งช่วงไม่เหมือนกัน)
- Structure labels: :5 :s5 :L5 :F3 :c3 :sL3 :L3 x:c3
- ลำดับ: อิมพัลส์ 5-F3-?5-F3-L5 | ซิกแซก 5-F3-?5 | แฟลต F3-c3-?5 | สามเหลี่ยม F3-c3-c3-?3-?3 | terminal F3-c3-c3-?3-L3
- ตาราง label ราย condition: ห้ามเดา ให้เว้นว่างจนกว่าผู้ใช้ยืนยันจากหนังสือ

#### 2. อิมพัลส์ (1-5)
กฎหลัก
- 2 ย้อนไม่เกิน 100% ของ 1
- 3 ห้ามสั้นสุดใน 1,3,5
- มี 1 คลื่นใน 1,3,5 ขยาย โดยทั่วไป >=161.8% ของตัวยาวรอง
- Trending: 4 ห้ามทับพื้นที่ 2
- Alternation 2/4: ราคา เวลา %ย้อน ความซับซ้อน รูปแบบ
- Equality: คลื่นไม่ขยาย 2 ตัวมักเท่ากันหรือ 61.8%
- Channel: เส้น 0-2 และ 2-4
กรณี
- 1st extension: 3 <=61.8% ของ 1, 5 สั้นกว่า 3
- 3rd extension: 3 >161.8% ของ 1
- 5th extension: 5 ยาวสุด โดยทั่วไป >=100% ของระยะ 0-3
- 5th failure: 5 สั้นกว่า 4
- Terminal: ขาเป็น :3, 2 กับ 4 ทับกัน, ขยายได้ที่ 1/3/5

#### 3. แก้ตัว
Zigzag (5-3-5)
- B ย้อน A ไม่เกิน 61.8%
- C: truncated 38.2 ถึง <61.8 | normal 61.8 ถึง 161.8 | elongated >161.8 (%ของ A)
Flat (3-3-5): B >=61.8% ของ A, C >=38.2% ของ A
- Weak B 61.8-80 | Normal B 81-100 | Strong B >100
- C วัดเทียบ B
  B-failure: B 61.8-80, C 100-138.2
  Common: B 81-100, C 100-138.2
  C-failure: B 81-100, C <100
  Double failure: B 61.8-80, C <100
  Elongated: C >138.2
  Irregular: B 101-138.2, C 100-138.2
  Irregular failure: B 101-138.2, C <100
  Running: B >138.2, C <100

#### 4. สามเหลี่ยม (A-E, ขาละ :3)
- B = 38.2-261.8% ของ A
- อย่างน้อย 3 ใน 4 ขา (B-E) ย้อนขาก่อน >=50%
- เส้น B-D ต้องไม่ถูกขา C หรือ E ตัดก่อนจบ
Contracting: E เล็กกว่า D
- Limiting / Non-limiting
- แต่ละแบบมี Horizontal, Irregular, Running
- Limiting: thrust ประมาณ 75-125% ของขากว้างสุด และดูตำแหน่ง apex
Expanding: E ใหญ่สุด ขาเล็กสุดคือ A หรือ B
- Limiting / Non-limiting
- Horizontal, Irregular, Running
Neutral: C ใหญ่สุด, A กับ E ใกล้กัน

#### 5. Neely extensions และผสม
- Diametric 7 ขา A-G: bow-tie, diamond
- Symmetrical 9 ขา A-I
- Double/Triple Zigzag
- Double/Triple Combination (flat, zigzag, triangle ต่อกันด้วย X โดย triangle อยู่ท้าย)
- Double/Triple Three
- X เล็ก <61.8% | X ใหญ่ >=161.8%
- Missing wave, Emulation: แสดงเป็นคำเตือน ไม่ตัดสินอัตโนมัติ
- Complexity, Compaction, Power rating: ให้ผู้ใช้กำกับ

#### 6. ยืนยันหลังจบแพทเทิร์น
- อิมพัลส์: เส้น 2-4 ถูกเบรกในเวลา <= คลื่น 5
- แก้ตัว: เส้น 0-B ถูกเบรกในเวลา <= คลื่น C
- หลัง 1st ext: มักแก้กลับถึงโซนคลื่น 4
- หลัง 5th ext: ย้อน 5 อย่างน้อย 61.8 แต่ไม่ครบ 100
- หลัง 5th failure และ terminal: ต้องถูกย้อนหมด (terminal ภายใน <=50% ของเวลา)
- สามเหลี่ยม: ต้องมี thrust ออกจากเส้น B-D

#### 7. Fibonacci
- Retracement: 23.6 38.2 50 61.8 78.6 100
- Extension/Projection: 61.8 100 127.2 138.2 161.8 200 261.8 423.6
- Time: 38.2 61.8 100 161.8

#### 8. หมายเหตุ
สเปกนี้เป็นสรุปจากความจำ ไม่ใช่เนื้อหาครบทั้งเล่ม Mastering Elliott Wave ค่าช่วงต้องตรวจกับหนังสือก่อนใช้ตัดสินใจเทรด

## 3. Fib
- Fib ปกติ (แท็บ Fib): ค่าเดิม ไม่เปลี่ยนสีตามราคา
- สลับชุดที่เส้นได้: Normal / Principle Hit / NeoWave Hit
