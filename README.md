# Citra Studio

Editor pengolahan citra lokal dengan 7 kategori filter, preview langsung, panel yang dapat diubah ukurannya, filter flow, dan histogram RGB sebelum/sesudah dengan skala bersama.

## Menjalankan

Memerlukan Node.js 22.18+ atau Node.js 24.

```sh
npm install
npm run dev
```

Buka alamat yang dicetak Vite. Untuk produksi: `npm run build`, lalu deploy folder `dist` ke Vercel (preset Vite). Tidak membutuhkan backend.

## Pemakaian

- Menu File → Open media membuka gambar/video, Camera membuka kamera, dan Sample memuat gambar contoh. Kamera meminta izin browser (localhost atau HTTPS).
- Pilih kategori di Filters. Properties langsung menampilkan semua kontrol kategori, tanpa dropdown metode. Poles Gambar memiliki tujuh slider dalam satu filter; metode lain bisa diaktifkan lewat checkbox.
- Tambahkan lewat tombol + atau geser parameter. Menggeser beberapa slider Poles Gambar memperbarui slot Flow yang sama.
- Klik kartu filter untuk mengubah parameter. Gunakan tombol mata, hapus, dan panah untuk mengatur flow.
- Seret filter dari Library ke Flow untuk menambahkannya. Letakkan di atas kartu untuk menyisipkan sebelum kartu tersebut. Seret kartu aktif untuk mengubah urutan.
- Seret tab panel untuk membagi area atau menggabungkannya menjadi tab. Double-click tab, tombol Float, atau Shift+drag melepas panel menjadi jendela mengambang di dalam aplikasi.
- Geser bilah atas panel mengambang untuk memindahkannya; tarik tepinya untuk resize. Seret tab untuk docking kembali, atau gunakan tombol Dock.
- Menu View mengatur panel yang ditampilkan, kunci layout, dan reset layout. Ukuran dan susunan panel tersimpan di browser.
- Tarik pembatas antar area atau antar panel untuk mengubah ukurannya.
- Tombol kode di tiap metode membuka cara kerja, rumus, contoh, dan file implementasi asli. Untuk Poles Gambar, pilih bagian Kecerahan/Kontras/dll atau Alur lengkap. Setiap pengaturan mempunyai fungsi sendiri di `src/filters/tune/`.
- Export image menyimpan PNG. Record output merekam hasil video/kamera secara real-time ke WebM tanpa audio; tekan Stop & save untuk mengunduh. Ini bukan ekspor file video offline. Kecepatan adalah playback speed.

## Struktur

`src/filters/` berisi satu file per metode. `types.ts` berisi kontrak piksel dan helper konvolusi. `index.ts` mendaftarkan metode serta mengimpor kode aslinya untuk panel kode. `src/App.tsx` berisi antarmuka, media, histogram, dan flow. `src/components/` memisahkan dock panel, penyimpanan layout, drag-and-drop, dan pembaca kode. `src/main.tsx` hanya memulai aplikasi.

## Batas versi awal

Pemrosesan memakai Canvas + CPU di Web Worker agar tidak memblokir interaksi. Hanya satu pekerjaan diproses pada satu waktu; perubahan slider berikutnya memakai state terbaru, tanpa menumpuk frame. Saat slider digeser, preview memakai sisi terpanjang 640 piksel (360 untuk Median), lalu kembali ke 960 setelah berhenti. Ekspor PNG menunggu render penuh terbaru. Video/kamera memakai maksimal 640 piksel (360 dengan Median). Tidak ada upscale. Histogram dihitung di worker maksimal sekitar 3 kali/detik; preview interaktif/video memakai sampel hingga 65.536 piksel, sedangkan histogram foto final menghitung seluruh piksel preview. Filter berat dan banyak filter berurutan tetap dapat menurunkan FPS. Belum ada ekspor resolusi asli, audio video, undo/redo, atau penyimpanan media/filter workspace. Susunan panel tersimpan secara lokal. Panel mengambang berada di dalam halaman browser, bukan jendela sistem operasi. Ambience memakai pendekatan kompresi tonal sederhana, bukan algoritma proprietary Snapseed. File media diproses lokal; font antarmuka diambil dari Google Fonts dengan fallback font sistem.

## Verifikasi

`npm test` memeriksa perhitungan penting dan kasus batas filter/histogram. `node scripts/benchmark.mjs` membandingkan perhitungan Poles Gambar lama dengan versi tanpa alokasi array per piksel. `npm run build` memeriksa TypeScript dan membuat paket produksi.
