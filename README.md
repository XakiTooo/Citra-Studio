# Citra Studio

**Local Image Processing Editor**

Citra Studio merupakan aplikasi pengolahan citra berbasis lokal yang menyediakan berbagai metode pemrosesan gambar dan video secara interaktif. Aplikasi ini dilengkapi dengan tujuh kategori filter, live preview, panel workspace yang fleksibel, filter flow, serta histogram RGB untuk membandingkan kondisi citra sebelum dan sesudah pemrosesan.

---

## Daftar Isi

- [Fitur Utama](#fitur-utama)
- [Persyaratan Sistem](#persyaratan-sistem)
- [Instalasi dan Menjalankan Aplikasi](#instalasi-dan-menjalankan-aplikasi)
- [Panduan Penggunaan](#panduan-penggunaan)
- [Struktur Proyek](#struktur-proyek)
- [Batasan Versi Awal](#batasan-versi-awal)
- [Pengujian dan Verifikasi](#pengujian-dan-verifikasi)

---

## Fitur Utama

- **Image & Video Processing** — Mendukung pengolahan gambar dan video melalui antarmuka aplikasi.
- **Seven Filter Categories** — Menyediakan tujuh kategori filter dengan berbagai parameter pengolahan.
- **Live Preview** — Menampilkan hasil pemrosesan secara langsung ketika parameter diubah.
- **Flexible Workspace** — Panel dapat dipindahkan, diubah ukurannya, digabungkan, maupun dibuat mengambang.
- **Filter Flow** — Mengatur urutan dan kombinasi filter dalam satu alur pemrosesan.
- **RGB Histogram** — Menampilkan histogram RGB sebelum dan sesudah pemrosesan dengan skala yang sama.
- **Code Reference** — Menyediakan penjelasan metode, rumus, contoh, dan kode implementasi.
- **Local Processing** — Memproses file media secara lokal tanpa memerlukan backend.

---

## Persyaratan Sistem

Sebelum menjalankan aplikasi, pastikan perangkat telah memenuhi persyaratan berikut:

| Komponen | Persyaratan |
|---|---|
| Node.js | Versi 22.18+ atau 24 |
| Package Manager | npm |
| Browser | Browser modern yang mendukung Canvas dan Web Worker |
| Koneksi Internet | Diperlukan untuk mengambil font dari Google Fonts |

## Instalasi dan Menjalankan Aplikasi

### 1. Clone Repository

Unduh repository ke komputer menggunakan perintah berikut:

```bash
git clone <repository-url>
cd citra-studio
```

### 2. Install Dependencies

Jalankan perintah berikut untuk menginstal seluruh dependensi yang diperlukan:

```bash
npm install
```

### 3. Jalankan Development Server

Gunakan perintah berikut untuk menjalankan aplikasi dalam mode pengembangan:

```bash
npm run dev
```

Setelah berhasil dijalankan, buka alamat lokal yang ditampilkan oleh Vite melalui browser.

### 4. Build untuk Produksi

Untuk membuat versi produksi aplikasi, jalankan:

```bash
npm run build
```

Hasil build akan tersimpan dalam folder `dist`. Folder tersebut dapat di-deploy ke Vercel dengan menggunakan preset Vite.

---

## Panduan Penggunaan

### 1. Membuka Media

Aplikasi menyediakan beberapa opsi untuk memasukkan media melalui menu **File**:

- **Open Media** untuk membuka file gambar atau video dari perangkat.
- **Camera** untuk menggunakan kamera secara langsung.
- **Sample** untuk memuat gambar contoh yang tersedia.

Penggunaan kamera memerlukan izin akses browser dan hanya dapat dilakukan melalui localhost atau koneksi HTTPS.

### 2. Menggunakan Filter

Pilih salah satu kategori melalui panel **Filters**. Panel Properties akan menampilkan seluruh kontrol yang tersedia pada kategori tersebut tanpa perlu memilih metode melalui dropdown.

Pada kategori Poles Gambar, tersedia tujuh slider dalam satu filter. Sementara itu, metode lainnya dapat diaktifkan menggunakan checkbox.

Untuk menerapkan filter:

1. Pilih kategori filter yang diinginkan.
2. Tambahkan filter menggunakan tombol `+` atau geser parameter yang tersedia.
3. Perhatikan perubahan hasil melalui live preview.
4. Klik kartu filter pada Flow untuk mengubah parameternya.

Perubahan beberapa slider pada kategori Poles Gambar akan memperbarui slot Flow yang sama.

### 3. Mengatur Filter Flow

Filter Flow digunakan untuk mengatur urutan pemrosesan citra.

- Gunakan tombol mata untuk mengaktifkan atau menonaktifkan filter.
- Gunakan tombol hapus untuk menghilangkan filter dari Flow.
- Gunakan tombol panah untuk mengatur urutan pemrosesan.
- Seret filter dari Library ke Flow untuk menambahkan metode.
- Letakkan filter di atas kartu lain untuk menyisipkannya sebelum kartu tersebut.
- Seret kartu aktif untuk mengubah urutan filter.

### 4. Mengatur Workspace dan Panel

Citra Studio menyediakan sistem panel fleksibel untuk menyesuaikan tampilan workspace.

- Seret tab panel untuk membagi area atau menggabungkan panel menjadi satu tab.
- Klik dua kali tab, gunakan tombol Float, atau lakukan Shift + Drag untuk melepaskan panel menjadi panel mengambang di dalam aplikasi.
- Geser bagian atas panel mengambang untuk memindahkannya.
- Tarik bagian tepi panel untuk mengubah ukurannya.
- Seret tab untuk melakukan docking kembali atau gunakan tombol Dock.

Menu **View** menyediakan pengaturan untuk menampilkan atau menyembunyikan panel, mengunci layout, dan mengatur ulang susunan panel.

Ukuran dan susunan panel akan tersimpan secara lokal di browser. Pembatas antararea dan antarpanel juga dapat digeser untuk menyesuaikan ukuran workspace.

### 5. Melihat Implementasi Kode

Setiap metode filter menyediakan tombol kode untuk menampilkan informasi mengenai:

- Cara kerja metode.
- Rumus yang digunakan.
- Contoh perhitungan.
- File implementasi asli.

Khusus kategori Poles Gambar, pengguna dapat memilih bagian tertentu seperti Kecerahan, Kontras, dan parameter lainnya, atau melihat Alur Lengkap.

Setiap pengaturan memiliki implementasi tersendiri di direktori `src/filters/tune/`.

### 6. Mengekspor Hasil

Aplikasi menyediakan dua jenis keluaran:

**Export Image**
- Menyimpan hasil pengolahan citra dalam format PNG.
- Proses ekspor menunggu render penuh terbaru sebelum file diunduh.

**Record Output**
- Merekam hasil pemrosesan video atau kamera secara real-time.
- Hasil rekaman disimpan dalam format WebM.
- Tidak menyertakan audio.
- Gunakan tombol Stop & Save untuk menghentikan perekaman dan mengunduh hasilnya.

Fitur Record Output digunakan untuk merekam hasil pemrosesan yang sedang berjalan, bukan untuk mengekspor file video secara offline.

**Catatan:** Pengaturan Speed berfungsi untuk mengubah kecepatan playback video.

---

## Struktur Proyek

Berikut merupakan gambaran struktur direktori utama Citra Studio:

```text
citra-studio/
│
├── src/
│   ├── filters/
│   │   ├── tune/
│   │   ├── types.ts
│   │   └── index.ts
│   │
│   ├── components/
│   │
│   ├── App.tsx
│   └── main.tsx
│
├── scripts/
│   └── benchmark.mjs
│
├── package.json
└── README.md
```

**Penjelasan Direktori dan File:**

| File / Direktori | Deskripsi |
|---|---|
| `src/filters/` | Menyimpan implementasi setiap metode pengolahan citra. |
| `src/filters/tune/` | Menyimpan implementasi setiap pengaturan pada kategori Poles Gambar. |
| `src/filters/types.ts` | Berisi kontrak piksel dan helper untuk operasi konvolusi. |
| `src/filters/index.ts` | Mendaftarkan metode filter dan mengimpor kode implementasi untuk panel kode. |
| `src/components/` | Berisi komponen pendukung seperti dock panel, penyimpanan layout, drag-and-drop, dan pembaca kode. |
| `src/App.tsx` | Mengelola antarmuka utama, media, histogram, dan Filter Flow. |
| `src/main.tsx` | Menjadi titik awal untuk menjalankan aplikasi. |
| `scripts/benchmark.mjs` | Digunakan untuk melakukan benchmark performa pengolahan citra. |

---

## Batasan Versi Awal

Citra Studio menggunakan Canvas dan CPU melalui Web Worker untuk menjalankan pemrosesan citra tanpa menghambat interaksi antarmuka. Namun, terdapat beberapa batasan teknis pada versi awal aplikasi.

### 1. Pemrosesan dan Performa

- Hanya satu pekerjaan pemrosesan yang dijalankan pada satu waktu.
- Perubahan slider berikutnya menggunakan state terbaru tanpa menumpuk frame pemrosesan.
- Saat slider digeser, preview menggunakan sisi terpanjang 640 piksel, atau 360 piksel untuk filter Median.
- Setelah interaksi berhenti, preview kembali menggunakan resolusi maksimal 960 piksel.
- Pemrosesan video dan kamera menggunakan maksimal 640 piksel, atau 360 piksel ketika menggunakan filter Median.
- Aplikasi tidak melakukan upscale terhadap media.

### 2. Histogram

- Histogram dihitung melalui Web Worker dengan frekuensi maksimal sekitar tiga kali per detik.
- Preview interaktif dan video menggunakan sampel hingga 65.536 piksel.
- Histogram foto final menghitung seluruh piksel pada preview.

### 3. Ekspor dan Fitur yang Belum Tersedia

Beberapa fitur belum tersedia pada versi awal, yaitu:

- Ekspor gambar dengan resolusi asli.
- Dukungan audio pada video.
- Fitur Undo dan Redo.
- Penyimpanan media dan konfigurasi Filter Flow sebagai workspace.

Filter dengan beban pemrosesan tinggi atau penggunaan banyak filter secara berurutan juga dapat menurunkan FPS aplikasi.

### 4. Penyimpanan dan Tampilan

- Susunan panel disimpan secara lokal melalui browser.
- Panel mengambang hanya berada di dalam halaman aplikasi, bukan sebagai jendela terpisah pada sistem operasi.
- File media diproses secara lokal tanpa dikirim ke backend.
- Font antarmuka menggunakan Google Fonts dengan fallback ke font sistem.

### 5. Implementasi Ambience

Efek Ambience menggunakan pendekatan kompresi tonal sederhana dan bukan merupakan implementasi algoritma proprietary milik Snapseed.

---

## Pengujian dan Verifikasi

Citra Studio menyediakan beberapa perintah untuk memeriksa fungsionalitas, performa, dan kesiapan aplikasi.

### 1. Unit Testing

```bash
npm test
```

Digunakan untuk memeriksa perhitungan penting serta berbagai kasus batas pada metode filter dan histogram.

### 2. Performance Benchmark

```bash
node scripts/benchmark.mjs
```

Digunakan untuk membandingkan performa perhitungan Poles Gambar versi lama dengan implementasi terbaru yang mengurangi alokasi array pada setiap piksel.

### 3. Production Build

```bash
npm run build
```

Digunakan untuk memeriksa TypeScript sekaligus menghasilkan paket aplikasi untuk kebutuhan deployment.

---

**Citra Studio**  
*Local Image Processing Editor*

