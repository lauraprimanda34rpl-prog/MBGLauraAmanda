# 🍱 Sistem Distribusi MBG (Makanan Bergizi Gratis)

Aplikasi web sederhana untuk mencatat, memantau, dan mengelola distribusi Makanan Bergizi Gratis (MBG) ke setiap kelas secara real-time, terhubung dengan Google Sheets sebagai database.

---

## ✨ Fitur Aplikasi

- **Dashboard ringkasan** — total kelas, sudah menerima, belum menerima, total porsi
- **Form input data** — tambah data distribusi per kelas dengan mudah
- **Tabel data** — tampilkan semua data distribusi secara rapi
- **Filter & pencarian** — cari berdasarkan nama kelas, status, atau tanggal
- **Ubah status** — tandai kelas dari "Belum" menjadi "Sudah" menerima MBG
- **Notifikasi toast** — feedback visual setelah setiap aksi
- **Mode demo** — bisa dijalankan tanpa Google Sheets untuk preview
- **Responsive** — tampilan optimal di HP maupun desktop
- **Tema pink pastel** — desain modern dan estetik

---

## 📁 Struktur File

```
mbg-system/
├── index.html            # Halaman utama aplikasi
├── style.css             # Styling pink pastel aesthetic
├── script.js             # Logika JavaScript (fetch, filter, render)
├── google-apps-script.js # Kode untuk Google Apps Script
└── README.md             # Dokumentasi ini
```

---

## 📊 Cara Membuat Google Sheets

1. Buka [Google Sheets](https://sheets.google.com) dan buat spreadsheet baru
2. Beri nama spreadsheet, misalnya: **"Database MBG Sekolah"**
3. Pada tab sheet pertama, beri nama tab: **"Data MBG"**
4. Buat header di baris pertama (baris 1):

| A | B | C | D | E |
|---|---|---|---|---|
| Nama Kelas | Jumlah Siswa | Jumlah Porsi MBG | Status Distribusi | Tanggal Distribusi |

5. Salin **ID Spreadsheet** dari URL:
   ```
   https://docs.google.com/spreadsheets/d/[ID_INI]/edit
   ```

---

## ⚙️ Cara Setup Google Apps Script

### Langkah 1 — Buka Apps Script Editor

1. Di Google Sheets, klik menu **Extensions → Apps Script**
2. Hapus kode default yang ada

### Langkah 2 — Salin Kode

1. Buka file `google-apps-script.js` di project ini
2. Salin seluruh isinya ke editor Apps Script
3. Ganti nilai `SPREADSHEET_ID` dengan ID spreadsheet kamu:
   ```javascript
   const SPREADSHEET_ID = "1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgVE2upms";
   ```

### Langkah 3 — Deploy sebagai Web App

1. Klik tombol **Deploy → New deployment**
2. Klik ikon ⚙️ di sebelah "Select type" → pilih **Web app**
3. Isi konfigurasi:
   - **Description**: Sistem MBG API
   - **Execute as**: Me (akun Google kamu)
   - **Who has access**: **Anyone** ← penting!
4. Klik **Deploy**
5. Izinkan akses saat diminta (klik "Allow")
6. **Salin URL Web App** yang muncul, contoh:
   ```
   https://script.google.com/macros/s/AKfycbxXXXXXXXXXXXXX/exec
   ```

---

## 🔗 Cara Menghubungkan ke Web App

1. Buka file `script.js`
2. Ganti nilai `APPS_SCRIPT_URL` di baris paling atas:
   ```javascript
   const APPS_SCRIPT_URL = "https://script.google.com/macros/s/URL_KAMU_DISINI/exec";
   ```
3. Simpan file

---

## 🚀 Cara Menjalankan Project

### Opsi A — Buka Langsung (Paling Mudah)
Cukup buka file `index.html` di browser. Aplikasi akan berjalan dalam **mode demo** dengan data contoh.

### Opsi B — Dengan Live Server (VS Code)
1. Install ekstensi **Live Server** di VS Code
2. Klik kanan `index.html` → **Open with Live Server**
3. Aplikasi terbuka di `http://localhost:5500`

### Opsi C — Upload ke Hosting
Upload semua file (`index.html`, `style.css`, `script.js`) ke hosting seperti:
- [GitHub Pages](https://pages.github.com) (gratis)
- [Netlify](https://netlify.com) (gratis)
- [Vercel](https://vercel.com) (gratis)

---

## 🔄 Cara Kerja Fetch API

Aplikasi menggunakan `fetch()` untuk berkomunikasi dengan Google Apps Script:

### Mengambil Data (GET)
```javascript
// Ambil semua data dari Google Sheets
const response = await fetch(`${APPS_SCRIPT_URL}?action=getData`);
const json = await response.json();
// json.data = array of rows
```

### Menambah Data (POST)
```javascript
// Kirim data baru ke Google Sheets
const response = await fetch(APPS_SCRIPT_URL, {
  method: "POST",
  headers: { "Content-Type": "text/plain" },
  body: JSON.stringify({
    action: "addData",
    namaKelas: "RPL 1",
    jumlahSiswa: 36,
    jumlahPorsi: 36,
    status: "Belum",
    tanggal: "2025-01-15"
  })
});
```

### Update Status (POST)
```javascript
// Ubah status kelas menjadi "Sudah"
const response = await fetch(APPS_SCRIPT_URL, {
  method: "POST",
  headers: { "Content-Type": "text/plain" },
  body: JSON.stringify({
    action: "updateStatus",
    rowIndex: 3,  // Nomor baris di Google Sheets
    status: "Sudah"
  })
});
```

---

## 🏫 Daftar Kelas yang Tersedia

| Jurusan | Kelas |
|---------|-------|
| RPL | RPL 1, RPL 2, RPL 3, RPL 4, RPL 5, RPL 6, RPL 7, RPL 8 |
| TKJ | TKJ 1, TKJ 2, TKJ 3 |
| PG  | PG 1, PG 2 |

---

## ⚠️ Catatan Penting

- Pastikan **"Who has access"** diset ke **Anyone** saat deploy Apps Script, agar web app bisa mengakses API
- Setiap kali mengubah kode Apps Script, buat **deployment baru** (bukan edit yang lama)
- Jika muncul error CORS, pastikan URL Apps Script sudah benar dan sudah di-deploy ulang
- Aplikasi tetap bisa dijalankan dalam **mode demo** tanpa Google Sheets

---

## 👨‍💻 Teknologi yang Digunakan

- HTML5, CSS3, JavaScript (Vanilla)
- Google Sheets sebagai database
- Google Apps Script sebagai backend API
- Font Awesome untuk ikon
- Google Fonts (Poppins)

---

*Dibuat untuk keperluan tugas sekolah / presentasi sistem informasi distribusi MBG*
