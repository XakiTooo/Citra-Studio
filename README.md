# Citra Studio

Editor pengolahan citra lokal dengan 12 metode, preview langsung, panel yang dapat diubah ukurannya, filter flow, dan histogram RGB sebelum/sesudah dengan skala bersama.

## Menjalankan

Memerlukan Node.js 22.18+ atau Node.js 24.

```sh
npm install
npm run dev
```

Buka alamat yang dicetak Vite. Untuk produksi: `npm run build`, lalu deploy folder `dist` ke Vercel (preset Vite). Tidak membutuhkan backend.

## Pemakaian

- Open media: gambar atau video yang didukung browser. Camera meminta izin kamera (localhost atau HTTPS).
- Pilih metode di kiri, lalu tambahkan lewat tombol + atau geser parameter.
- Klik kartu filter untuk mengubah parameter. Gunakan tombol mata, hapus, dan panah untuk mengatur flow.
- Tarik pembatas panel kiri, kanan, dan bagian bawah pada layar lebar.
- Lihat kode menampilkan file metode sebenarnya. Helper bersama juga tersedia.
- Export image menyimpan PNG. Record output merekam hasil video/kamera secara real-time ke WebM tanpa audio; tekan Stop & save untuk mengunduh. Ini bukan ekspor file video offline. Kecepatan adalah playback speed.

## Struktur

`src/filters/` berisi satu file per metode. `types.ts` berisi kontrak piksel dan helper konvolusi. `index.ts` mendaftarkan metode serta mengimpor kode aslinya untuk panel kode. `src/main.tsx` berisi antarmuka, media, histogram, dan flow.

## Batas versi awal

Pemrosesan memakai Canvas + CPU agar algoritma mudah dipelajari. Preview dan ekspor dibatasi lebar 960 piksel, tanpa upscale. Filter berat (terutama median) dan banyak filter berurutan bisa menurunkan FPS video. Tahap berikutnya adalah memindahkan metode yang sesuai ke WebGL/worker. Belum ada ekspor resolusi asli, audio video, undo/redo, atau penyimpanan workspace. File media diproses lokal; font antarmuka diambil dari Google Fonts dengan fallback font sistem.

## Verifikasi

`npm test` memeriksa perhitungan penting dan kasus batas filter. `npm run build` memeriksa TypeScript dan membuat paket produksi.
