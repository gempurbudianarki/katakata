# Katakata 📬✨ - Kotak Surat Gemas & Rahasia Si Gemoy

**Katakata** adalah sebuah aplikasi web pesan anonim interaktif yang dirancang dengan estetika modern, ramah, dan penuh kejutan visual. Menggunakan arsitektur *headless* terpisah antara Frontend interaktif 3D (React + Three.js) dan Backend aman berkinerja tinggi (Laravel).

---

## 🎨 Konsep & Alur Pengguna (User Experience)

1.  **Fase Selamat Datang (Welcome Screen):**
    Pengguna disuguhi halaman sambutan bergaya *Flat Vector* kustom (amplop SVG lucu dengan animasi goyang dan warna pastel serasi) yang sangat cepat, presisi, dan sepenuhnya responsif di layar ponsel maupun laptop tanpa adanya lagging atau pemotongan elemen.
2.  **Fase Pencarian (Idle):**
    Setelah menekan "Buka Kotak Pos", pengunjung disambut oleh karakter kotak pos 3D interaktif yang lucu. Mata bulatnya terus mengikuti pergerakan kursor atau sentuhan layar. Kamera 3D mendeteksi aspek rasio layar secara dinamis (Melakukan *Auto-Zoom Out* di orientasi potret/HP agar kotak pos tidak terpotong di samping).
3.  **Fase Surat Ditemukan (Found):**
    Jika ada pesan untuk nama tersebut, kotak pos membuka pintunya, benderanya naik, dan surat-surat 3D bersayap melayang di sekitarnya. Daftar pesan ditampilkan di bagian kanan sebagai **kartu memo kertas scrapbook** bermargin presisi. Pengguna dapat membaca detail surat lewat **RPG dialogue box** di bagian bawah yang aman dari risiko kepotong/luap (dilengkapi scrollbar internal & tutup cepat dengan tap backdrop).
4.  **Fase Hasil Kosong (Empty):**
    Jika tidak ada pesan, karakter kotak pos menampilkan ekspresi sedih (cemberut, bergetar, dan meneteskan bulir air mata biru), lalu mengajak pengguna menulis pesan baru untuk nama tersebut.
5.  **Fase Pengiriman (Success):**
    Pengguna dapat mengirim pesan baru. Setelah tombol "Kirim" ditekan, kotak pos melakukan gerakan **lompat gembira (backflip bounce)** disertai **ledakan konfeti warna-warni** yang meriah.

---

## 🚀 Arsitektur & Teknologi Stack

### 1. Frontend (Client-side)
*   **React.js 19:** Pengelolaan *state* aplikasi secara reaktif.
*   **Three.js (WebGL):** Merender seluruh objek 3D (kotak pos, kaki, sepatu, sayap, awan, air mata, konfeti, dan surat melayang) secara langsung di peramban.
*   **Tailwind CSS v4:** Penataan gaya bertema *Claymorphic* / *Neo-brutalist* yang responsif.
*   **Lucide React:** Paket ikon modern berkualitas tinggi.
*   **Vite 8:** *Bundler* aset frontend yang super cepat.

### 2. Backend (Server-side)
*   **Laravel 11/12:** Sebagai API engine penyedia data dan gerbang keamanan.
*   **MySQL / SQLite:** Penyimpanan data pesan secara persisten.

---

## 📁 Struktur Folder Utama

```
katakata/
├── app/
│   ├── Http/Controllers/
│   │   └── MessageController.php  <-- Logika API pencarian & penyimpanan pesan (Aman dari XSS)
│   └── Models/
│       └── Message.php            <-- Model database Eloquent untuk pesan
├── config/                        <-- Konfigurasi Laravel
├── database/
│   └── migrations/                <-- Skema tabel messages (dilengkapi indeks pencarian)
├── resources/
│   ├── css/
│   │   └── app.css                <-- Kustom gaya CSS (Washi tape, scrollbar imut, & tema Tailwind v4)
│   ├── js/
│   │   ├── app.jsx                <-- Entry point inisialisasi React
│   │   └── components/
│   │       ├── AppLayout.jsx      <-- Layout utama, form, & kartu memo scrapbook
│   │       └── CuteMailbox3D.jsx  <-- Engine Three.js untuk karakter kotak pos & partikel animasi
│   └── views/
│       └── app.blade.php          <-- Layout HTML utama dengan meta SEO yang dioptimalkan
├── routes/
│   ├── api.php                    <-- Endpoint API (/messages/search dan /messages/store)
│   └── web.php                    <-- Routing SPA React
└── vite.config.js                 <-- Konfigurasi integrasi Laravel-Vite
```

---

## 🔒 Keamanan & Penanganan Bug Utama

*   **Pencegahan False Positive XSS:**
    Validasi regex di `MessageController.php` telah disempurnakan menggunakan pola `/<[a-zA-Z\/][^>]*>/` yang khusus mendeteksi tag HTML nyata (seperti `<script>` atau `<b>`). Emotikon seperti `<3` atau rumus matematika seperti `5 < 10` kini **diperbolehkan sepenuhnya**.
*   **Case-insensitive Search Universal:**
    Menggunakan query `LOWER(target_name)` untuk menjamin pencarian case-insensitive berfungsi sama baiknya di MySQL, SQLite, maupun PostgreSQL.
*   **WebGL Lifecycle Optimization:**
    Engine Three.js dirancang untuk diinisialisasi hanya sekali saat dimuat pertama kali. Penambahan surat dan pergantian status dilakukan secara dinamis pada mesh yang ada, mencegah kedipan layar (*canvas flicker*) dan kebocoran memori.

---

## 💻 Cara Menjalankan Proyek Secara Lokal

### Prasyarat
*   PHP >= 8.2
*   Composer
*   Node.js & npm
*   Laragon (direkomendasikan) atau Web Server lokal lainnya

### Langkah Instalasi

1.  **Unduh Dependensi Backend:**
    ```bash
    composer install
    ```
2.  **Unduh Dependensi Frontend:**
    ```bash
    npm install
    ```
3.  **Pengaturan Environment:**
    Salin file `.env.example` menjadi `.env` dan sesuaikan koneksi database Anda (bisa menggunakan MySQL atau SQLite).
    ```bash
    copy .env.example .env
    ```
4.  **Generate App Key:**
    ```bash
    php artisan key:generate
    ```
5.  **Jalankan Migrasi Database:**
    ```bash
    php artisan migrate
    ```
6.  **Jalankan Server Lokal:**
    Buka dua tab terminal terpisah dan jalankan perintah berikut:

    *Terminal 1 (Laravel Server):*
    ```bash
    php artisan serve
    ```
    *(Aplikasi akan berjalan di http://localhost:8000)*

    *Terminal 2 (Vite Development Hot-reload):*
    ```bash
    npm run dev
    ```

7.  **Build untuk Produksi:**
    Jika ingin mengompilasi aset untuk diunggah ke server hosting:
    ```bash
    npm run build
    ```

---

## 🧪 Menjalankan Pengujian (Testing)

Jalankan test suite terintegrasi untuk memverifikasi fungsionalitas API dan keamanan:
```bash
php artisan test
```
*(Memeriksa validasi input kosong, penolakan tag HTML XSS, pencarian case-insensitive, dan dukungan terhadap simbol `<3`)*.
