# Sarabun Demo 2 – Document Management (Laravel 10)

> ระบบจัดการหนังสือราชการ (รับเข้า/ส่งออก), ติดตามสถานะ, จัดเก็บเอกสาร, จัดการผู้ใช้/สิทธิ์ บน Laravel 10 + PHP 8.2 (XAMPP)

---

## 1) System Overview
- Tech stack
  - Backend: `Laravel 10` (`composer.json`), PHP ≥ 8.1 (ใช้งานจริง 8.2.12)
  - Frontend: `Tailwind CSS`, `Alpine.js`, (มี `Vite` แบบ simplified สำหรับ build: `vite.simple.config.js`), ส่วน assets หลักอยู่ที่ `public/dist/assets/`
  - DB: MySQL (ดู `.env.example`)
  - Auth: Laravel session + middleware `auth.admin` (กำหนดใน `routes/web.php`)
- Build/Run
  - Dev Server (อย่างใดอย่างหนึ่ง)
    - `php artisan serve` → http://127.0.0.1:8000
    - หรือ Apache (XAMPP) โดยตั้ง DocumentRoot ไปที่ `public/`
  - CSS Build (Tailwind)
    - `npx tailwindcss -i ./public/css/app.css -o ./public/css/compiled.css --minify`
  - Vite Build (ถ้าต้องการ bundle เพิ่ม)
    - `npm run build` → ออกที่ `public/build/*` (ตาม `vite.simple.config.js`)
- Important paths
  - Views: `resources/views/`
  - Controllers: `app/Http/Controllers/`
  - Public assets: `public/dist/assets/*`, `public/css/compiled.css`
  - Routes: `routes/web.php`
  - Migrations: `database/migrations/`

---

## 2) Core Modules
- Document (หนังสือเข้า)
  - Controller: `app/Http/Controllers/BookController.php`
  - Views: `resources/views/book/*`
  - Routes: `/book`, `/book/show`, `POST /book/save`, `POST /book/uploadPdf`, … (ดูรายละเอียดที่ `routes/web.php`)
- Registration (ผู้ใช้/สิทธิ์)
  - Controller: `UsersController.php`, `PermissionController.php`
  - Views: `resources/views/users/*`, `resources/views/permission/*`
  - Routes: `/users/*`, `/permission/*`
- Routing / Sender (หนังสือออก)
  - Controller: `BooksenderController.php`
  - Views: `resources/views/booksender/*`
  - Routes: `/bookSender`, `/listSender`, `POST /bookSender/save`, …
- Minute / Signature (ตราประทับ/เซ็น)
  - อยู่ใน `BookController` หลาย action เช่น `save_stamp`, `signature_stamp`, `manager_stamp`, `confirm_signature`
- Search (ค้นหา/กรองรายการ)
  - ตัวอย่าง: `POST /book/dataListSearch` (ใน `BookController`), DataTables บนหลายหน้า
- Archive (จัดเก็บ/ไดเรกทอรี)
  - Controller: `DirectoryController.php`
  - Views: `resources/views/directory/*`
  - Routes: `/directory`, `POST /directory/listData`
- Tracking (ติดตามสถานะ)
  - Controller: `TrackController.php`
  - Views: `resources/views/tracking/*`
  - Routes: `/tracking`, `POST /tracking/dataReportMain`, …

---

## 3) API Map (Web routes)
ดูไฟล์ `routes/web.php` สำหรับรายการเต็ม

- Auth (public)
  - `GET /` → login view (`resources/views/login.blade.php`)
  - `POST /login/auth` → `LoginController@auth`
  - `GET /login/logout` → `LoginController@logout`
- Protected (middleware `auth.admin`)
  - Book (เอกสารเข้า)
    - `GET /book` → `BookController@index`
    - `GET /book/show` → `BookController@show`
    - `POST /book/save` → บันทึกเอกสาร
    - `POST /book/uploadPdf` → อัปโหลด PDF
    - `POST /book/save_stamp`, `POST /book/signature_stamp`, `POST /book/manager_stamp` → จัดการตรา/เซ็น
    - `POST /book/send_to_admin`, `POST /book/send_to_save`, `POST /book/confirm_signature` → เวิร์กโฟลว์ส่งต่อ/ยืนยัน
    - `POST /book/dataList`, `POST /book/dataListSearch` → ข้อมูลตาราง/ค้นหา
  - Users/Permissions
    - `GET /users/listUsers`, `GET /users/add`, `POST /users/add/save`, `POST /users/save`
    - `POST /users/toggle-receiver` → ตั้ง/ยกเลิก “ผู้รับแทงเรื่อง”
    - `GET /users/permission/{id}` + ชุด route สำหรับ CRUD สิทธิ์รอง
    - `GET /users/change_role/{id}` → สลับบทบาทใช้งาน
    - `GET /permissions/parent-options`, `POST /permissions/set-parent` → กำหนดสายบังคับบัญชา (parent)
  - Sender (หนังสือออก)
    - `GET /bookSender`, `GET /listSender`, `POST /bookSender/save`, `POST /listSender/listData`
    - `POST /bookSender/bookType`, `POST /bookSender/getPosition`
  - Tracking
    - `GET /tracking`, `GET /tracking/detail/{id}`
    - `POST /tracking/dataReportMain`, `POST /tracking/dataReportDetail`, `POST /tracking/getDetailAll`
  - Directory (แฟ้มจัดเก็บ)
    - `/directory`, สร้างแฟ้ม → `/directory/create_directory` และดึงรายการ → `POST /directory/listData`
- Mail (public)
  - `GET /email` → `EmailController@index`

ตัวอย่างพารามิเตอร์
- `POST /book/uploadPdf` → body: `{ file: <PDF>, _token }`
- `POST /users/toggle-receiver` → body: `{ id: <userId>, _token }`
- `GET /tracking/detail/{id}` → path: `{ id }`

---

## 4) Data Model
- ตารางที่มี migration จริง
  - `users` (`2014_10_12_000000_create_users_table.php`)
  - `password_reset_tokens`
  - `failed_jobs`
  - `personal_access_tokens`
  - `books` (`2025_03_12_015638_create_books_table.php`) – ปัจจุบันมีแค่ `id`, `timestamps` (ควรขยายคอลัมน์ให้รองรับเนื้อหาหนังสือ)
- ตารางที่อ้างอิงจากโค้ด (คาดหมาย)
  - สิทธิ์/ตำแหน่ง/สายบังคับบัญชา (พบใน `UsersController`, `PermissionController`) เช่น `permissions`, `positions`, ตารางความสัมพันธ์สิทธิ์-ผู้ใช้
  - เอกสารแนบท้าย/เส้นทางการส่งต่อ อาจเก็บในตารางเสริมของ `books`
- ความสัมพันธ์หลัก (คาดหมาย)
  - `users` 1..N `permissions` (primary + secondary), มี `parent_id` (สายบังคับบัญชา)
  - `books` 1..N `stamps/signatures/movements`

คำแนะนำการปรับปรุงตาราง `books`
```sql
ALTER TABLE books
  ADD subject varchar(255),
  ADD sender varchar(255),
  ADD received_at datetime null,
  ADD status int default 0,
  ADD file_path varchar(255) null,
  ADD number_stamp_json json null;
```

---

## 5) Workflow Mapping
- รับหนังสือเข้า
  1. ผู้ใช้อัปโหลด PDF → `POST /book/uploadPdf`
  2. กรอกรายละเอียด → `POST /book/save`
  3. ประทับตรา/เซ็น (ถ้ามี) → `POST /book/save_stamp`/`signature_stamp`/`manager_stamp`
  4. ส่งต่อเพื่ออนุมัติ/เกษียณ → `POST /book/send_to_admin`/`send_to_save`/`confirm_signature`
  5. ตรวจสอบได้ในหน้า `/book/show` และรายงาน `/tracking`
- ตั้งผู้รับแทงเรื่อง/สายบังคับบัญชา
  - Toggle receiver → `POST /users/toggle-receiver`
  - เลือก parent ผ่าน modal → `GET /permissions/parent-options` + `POST /permissions/set-parent`
- หนังสือออก
  - กรอกฟอร์ม → `POST /bookSender/save`
  - ดูรายการ → `/listSender` + `POST /listSender/listData`
- จัดเก็บเอกสาร
  - `/directory`, สร้างแฟ้ม → `/directory/create_directory` และดึงรายการ → `POST /directory/listData`
- Tracking
  - `/tracking`, ดูรายละเอียด → `/tracking/detail/{id}`

---

## 6) Config & Feature Flags
- `.env`
  - `APP_URL` ต้องตรงกับวิธีที่เปิดระบบ (artisan serve vs Apache Path/vhost)
  - (ทางเลือก) `ASSET_URL` ใช้เมื่อระบบอยู่ใต้ path เช่น `/sarabun-demo2/public`
- Frontend build
  - `tailwind.config.js` ระบุ `content` ให้ครอบคลุม Blade ทั้งหมด
  - `vite.simple.config.js` สร้างไฟล์ไปที่ `public/build/*` (input: `resources/css/app.css`, `resources/js/app.js`)
- Web server
  - `public/.htaccess` มี rewrite rules สำหรับ Laravel และ `Options -Indexes`

---

## 7) Logging / Audit / Security
- Logs: `storage/logs/laravel.log`
- CSRF: โปรเทคด้วย `@csrf` ในฟอร์ม (พบในหลาย view เช่น `resources/views/login.blade.php`)
- AuthZ: มีกลุ่ม `auth.admin` ครอบเส้นทางส่วนใหญ่
- ข้อเสนอแนะ
  - เพิ่มการบันทึก audit trail ของ action สำคัญ (เช่น stamp/signature/save)
  - เพิ่ม Policy/Permission check ใน Controller ทีละ action
  - เปิด rate-limit บาง endpoint ที่เป็น Ajax หนัก

---

## 8) Quick Wins & Risks
- Quick Wins
  - ตั้ง `APP_URL` ให้ตรงกับการเข้าถึงจริง (artisan serve: `http://127.0.0.1:8000`, Apache path: `http://localhost/sarabun-demo2/public`)
  - รวม assets ให้ชี้จาก `{{ asset(...) }}` ทั้งหมด (ตอนนี้ไฟล์หลักอยู่ `public/dist/assets/*` และ `public/css/compiled.css`)
  - ขยาย schema `books` ให้ครอบคลุมข้อมูลธุรกรรมจริง + index ที่จำเป็น
  - เพิ่ม test (Feature) สำหรับ flow หลัก: รับเข้า → ประทับตรา → ส่งต่อ → ติดตาม
- Risks
  - ความสอดคล้องของเส้นทาง assets ระหว่าง artisan serve vs Apache path
  - ตารางสิทธิ์/ตำแหน่งยังไม่เห็น migrations ครบ อาจขึ้นกับ seed ข้างนอก
  - ไฟล์ใหญ่ใน `BookController.php` (ใหญ่ >70KB) ควรแยก service/Action เพื่อลดความซับซ้อนและง่ายต่อการทดสอบ

---

## Setup (Quick Start)
1. ติดตั้ง Composer packages
```bash
composer install
cp .env.example .env
php artisan key:generate
```
2. ตั้งค่า `.env` ให้ `APP_URL` ตรงวิธีที่ใช้งาน
3. สร้างตาราง
```bash
php artisan migrate
```
4. ติดตั้ง Node packages และ build (ถ้าต้องการ)
```bash
npm install
# Build Vite (optional if you rely only on /public/dist + compiled.css)
npm run build
# Build Tailwind CSS (จำเป็นต่อ UI หลัก)
npx tailwindcss -i ./public/css/app.css -o ./public/css/compiled.css --minify
```
5. รันระบบ
```bash
php artisan serve
# หรือ Apache vhost ชี้ไปที่ ./public
```

---

## Development Notes
- หน้า layout หลัก: `resources/views/include/main.blade.php` (โหลด assets จาก `public/dist/assets/*`)
- หน้า login แบบ custom: `resources/views/login.blade.php`
- ไอคอน/รูปอัปโหลดที่เดิมชี้ `template/icon/upload.png` ถูกแทนด้วย `dist/assets/images/img-navbar-card.png`

---

© Sarabun Demo 2