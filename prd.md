# Product Requirement Document (PRD)
## Project: Lightweight Self-Hosted Video LMS Platform
**Stack:** Bun + Elysia (Backend) | Svelte (Frontend) | Local Server Storage (Video Hosting) | Vidstack (Media Player UI)

---

## 1. Executive Summary & Objective
Projek ini bertujuan untuk membina sistem Pengurusan Pembelajaran (LMS) berasaskan video yang efisien, pantas, dan kos efektif. Untuk meminimalkan kos infrastruktur di fasa awal, sistem ini **tidak menggunakan pihak ketiga seperti AWS S3** untuk storan video, dan **mengelakkan pengekodan Base64** kerana isu beban prestasi (overhead). 

Sistem menggunakan storan lokal pada VPS yang dikuasakan oleh **Bun + Elysia** di bahagian backend untuk mengendalikan pemindahan data binari (Binary Stream) berprestasi tinggi menerusi *HTTP Range Requests*, serta **Svelte** yang digabungkan dengan **Vidstack Player** di bahagian frontend untuk antaramuka pemutar video yang profesional, kaya fitur, dan responsif.

---

## 2. Core Architecture & Tech Stack
* **Frontend:** Svelte (SPA / Kit)
* **Media Player UI:** Vidstack (`vidstack/players/svelte`) - Untuk menangani UI/UX pemutar video standar industri (custom controls, speed rates, dsb).
* **Backend:** Bun + Elysia - Mengendalikan pengurusan fail binari (`Bun.file()`), penstriman video automatik (HTTP 206 Partial Content), dan automasi proses latar belakang.
* **Storage:** Local VPS Storage (`/storage/videos/`) - Fail video disimpan terus ke dalam disk sistem (SSD/NVMe).
* **Processing Tool:** FFmpeg (Installed on VPS) - Digunakan untuk memampatkan (compress) dan menukar resolusi video secara asinkronus (background job).

---

## 3. Key Features & Functional Requirements

### 3.1. Video Upload Module (Backend - Elysia)
* **Multipart Form-Data:** Menerima fail video mentah secara langsung dalam format biner tulin daripada frontend.
* **File Validation:** Menghadkan saiz fail maksimum (contoh: 500MB per video) dan jenis format (MP4, MOV, MKV).
* **Temporary Processing:** Menyimpan fail asal dalam direktori sementara (`/storage/temp/`).

### 3.2. Background Transcoding & Compression (Backend - FFmpeg)
* **Asynchronous Queue/Spawn:** Sebaik sahaja upload selesai, Elysia akan menjalankan proses `FFmpeg` di latar belakang (tidak menyekat response HTTP).
* **Optimization Specs:**
  * **Video Codec:** H.264 (`libx264`) - Keserasian tinggi merentas semua pelayar web.
  * **Audio Codec:** AAC (`aac`).
  * **Resolution:** Skala automatik ke 720p (`scale=-2:720`) untuk keseimbangan saiz fail dan kualiti visual.
  * **Compression Tuning:** Menggunakan Constant Rate Factor (`-crf 23`) untuk mengoptimumkan berat video.
* **Cleanup:** Memadam fail mentah asal daripada `/storage/temp/` selepas fail teroptimum selesai dijana di `/storage/ready/`.

### 3.3. Chunked Video Streaming Module (Backend - Bun)
* **HTTP Range Request (Status 206):** Menggunakan keupayaan *native* `Bun.file(path)` untuk memproses permintaan *partial bytes* daripada pelayar web secara automatik.
* **Memory Efficiency:** Fail video tidak dimuatkan ke dalam RAM secara keseluruhan; Bun akan mengalirkan bit data secara terus dari disk ke rangkaian.

### 3.4. Advanced Video Player Module (Frontend - Svelte & Vidstack)
* **Custom Professional UI:** Menggunakan komponen `<MediaPlayer>` dan `<VideoLayout>` dari Vidstack untuk tampilan premium (ala YouTube/Vimeo) yang konsisten di semua browser dan mobile device.
* **LMS Essential Features:**
  * **Playback Speed Control:** Menyediakan pilihan kecepatan putar (0.5x, 1x, 1.25x, 1.5x, 2x).
  * **Progress Tracking (Resume Feature):** Memanfaatkan event `timeupdate` (di-throttle) untuk menangkap `currentTime` video dan menyimpannya ke database via API Elysia setiap 5-10 detik.
  * **State Persistence:** Saat halaman dimuat ulang, player otomatis melakukan *seek* ke detik terakhir yang disimpan di database.
* **Basic Security:** 
  * Mengaktifkan atribut `crossOrigin` dan kebijakan *CORS* yang ketat di backend.
  * Menonaktifkan shortcut/klik kanan standar untuk mengunduh video dengan memanfaatkan konfigurasi layout Vidstack.

---

## 4. User Flow
1. **Admin / Pengajar:** Memilih fail video -> Klik "Upload" -> Svelte menghantar data binari `FormData` -> Elysia membalas "Upload Success & Processing" -> FFmpeg mengompresi video di background.
2. **Pelajar:** Membuka modul kursus -> Svelte memuatkan komponen **Vidstack Player** dengan URL streaming Elysia -> Pelayar web menghantar request `Range: bytes=0-` -> Elysia/Bun membalas dengan chunk video pertama -> Vidstack memutar video dengan kontrol kustom yang mulus. Vidstack secara periodik melaporkan progress belajar mahasiswa ke backend.

---

## 5. Non-Functional Requirements & Security
* **Performance:** Masa tindak balas (response time) untuk chunk pertama video mestilah < 200ms pada rangkaian standard. Vidstack harus di-render secara efisien tanpa menyebabkan *layout shift* (CLS) pada Svelte.
* **Concurrency:** Bun mesti mampu mengendalikan sekurang-kurangnya 50-100 stream serentak pada spesifikasi VPS permulaan tanpa kebocoran memori (memory leak).
* **Security:** Akses kepada endpoint `/stream/:filename` mesti dilindungi dengan middleware token (JWT) bagi memastikan hanya pelajar yang sah/membeli kursus sahaja boleh menstrim fail tersebut.

---

## 6. Prompt Panduan untuk AI Agent (Untuk Rujukan Code Generation)
> *"Bina sistem backend menggunakan Bun dan Elysia yang menerima muat naik video biner multipart, lalu jalankan FFmpeg di background untuk kompresi ke 720p libx264. Sediakan endpoint GET dengan `Bun.file()` yang mendukung HTTP Range Requests (206). Di sisi frontend Svelte, buatlah sebuah komponen pemutar video menggunakan library **Vidstack (`vidstack/players/svelte`)** lengkap dengan tema defaultnya. Pastikan player memiliki fitur pengaturan kecepatan (speed), dan kirimkan data `currentTime` secara berkala ke backend untuk menyimpan progress tontonan siswa."*