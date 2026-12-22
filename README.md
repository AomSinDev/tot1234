# โรงเรียนนวมินทราชินูทิศ เบญจมราชาลัย · บทเรียนออนไลน์ (React + Vite)

เว็บบทเรียนวิชาสังคมศึกษา ม.4 ประกอบด้วยแบบทดสอบก่อนเรียน เนื้อหา แบบทดสอบหลังเรียน เกมจับคู่ คะแนน และสถานะการส่งงาน

## รันในเครื่อง

```bash
npm install
npm run dev
```

เปิด URL ที่แสดงในเทอร์มินัล (ปกติคือ http://localhost:5173)

## build สำหรับขึ้นเว็บ

```bash
npm run build
```

ผลลัพธ์จะอยู่ในโฟลเดอร์ `dist/`

## deploy

- Vercel หรือ Netlify: import repo แล้วตั้งค่า build command เป็น `npm run build` และ output directory เป็น `dist`
- ตั้ง environment variable `VITE_SHEET_URL` เป็น URL ของ Apps Script เพื่อให้บันทึกคะแนนได้

## แก้ไขข้อมูล

ข้อมูลทั้งหมดอยู่ใน `src/data.js`
- `SCHOOL` และ `TOPICS` คือเนื้อหาในแท็บเนื้อหา (`title`, `body`, รูป `img` จาก `public/bg/`, ตำแหน่งครอปรูป `pos`)
- `SLIDES` คือ id ของไฟล์สไลด์ใน Google Drive (ไฟล์ต้องแชร์เป็น "ทุกคนที่มีลิงก์")
- `VIDEOS` คือ id ของคลิปใน Google Drive ใส่ `portrait: true` ถ้าเป็นคลิปแนวตั้ง ถ้าเว้นว่าง แท็บคลิปวิดีโอจะไม่แสดง
- `PRE_QUIZ` และ `POST_QUIZ` คือข้อสอบ โดย `a` คือ index ของคำตอบที่ถูก เริ่มนับจาก 0
- `GAME_PAIRS` คือคู่สำหรับเกมจับคู่ (`t` = หัวข้อทางซ้าย, `d` = คำอธิบายทางขวา)

## ภาพและหน้าตา

- ภาพหัวของแต่ละหน้าอยู่ที่ `public/bg/<ชื่อหน้า>.webp` (`login`, `pre`, `content`, `post`, `game`, `score`, `status`) เปลี่ยนภาพได้โดยวางไฟล์ชื่อเดิมทับ
- ชื่อและคำอธิบายของแต่ละหน้าอยู่ที่ `TABS` ใน `src/App.jsx`
- สีทั้งเว็บอยู่ที่ต้นไฟล์ `src/styles.css`
- ชื่อโรงเรียนบนแถบเมนูอยู่ที่ `Brand` ใน `src/ui.jsx` และคำที่ห้ามตัดบรรทัดกลางคำอยู่ที่ `KEEP` ในไฟล์เดียวกัน

## ข้อมูลที่เก็บ

ข้อมูลผู้ใช้และคะแนนเก็บใน localStorage ของเบราว์เซอร์ (ขึ้นต้นด้วย `nbr_`) และส่งไปที่ Google Sheets เมื่อกดบันทึก โดยใช้ URL ของ Apps Script จาก environment variable ชื่อ `VITE_SHEET_URL`
ลิงก์ปุ่ม "เปิดฐานข้อมูล" ของครูอยู่ที่ `SHEET_VIEW_URL` ใน `src/Teacher.jsx`
