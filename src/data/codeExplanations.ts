export type Explanation = { how: string; formula: string; example: string };
export const tuneGuides: Record<string, Explanation> = {
  brightness: {
    how: "Menambahkan nilai yang sama ke kanal R, G, dan B. Nilai positif mencerahkan; nilai negatif menggelapkan. Slider -100 sampai 100 dikonversi ke intensitas -255 sampai 255.",
    formula: "hasil = kanal + kecerahan × 2,55",
    example:
      "Kanal 100 dan kecerahan +20 menghasilkan 151. Nilai akhir dibatasi ke 0–255.",
  },
  contrast: {
    how: "Mengubah jarak intensitas terhadap titik tengah 128. Faktor dihitung sekali sebelum memproses piksel. Kontras 0 menghasilkan faktor 1, sehingga nilai tidak berubah.",
    formula:
      "faktor = ((100 + kontras) / 100)²; hasil = (kanal − 128) × faktor + 128",
    example:
      "Kanal 100 dengan kontras +20: faktor 1,44, sehingga hasilnya sekitar 88. Piksel di bawah 128 menjadi lebih gelap.",
  },
  saturation: {
    how: "Mengukur luminance dari RGB, lalu mengatur jarak setiap kanal terhadap luminance tersebut. Nilai -100 membuat ketiga kanal sama; nilai 0 mempertahankan warna.",
    formula:
      "Y = 0,299R + 0,587G + 0,114B; faktor = 1 + saturasi / 100; hasil = Y + (kanal − Y) × faktor",
    example:
      "Untuk kanal 200 dan luminance 120, saturasi +50 memberi faktor 1,5 dan menghasilkan 240.",
  },
  ambience: {
    how: "Mengompresi perbedaan tonal: nilai positif mengangkat area gelap dan menahan area terang. Ini pendekatan sederhana yang digunakan aplikasi ini; luminance Y dinormalisasi ke 0–1.",
    formula: "tambahan = ambience × 0,6 × (0,5 − Y)",
    example:
      "Y = 0,25 dan ambience +50 memberikan tambahan +7,5 pada setiap kanal. Pada Y = 0,75, tambahannya −7,5.",
  },
  highlights: {
    how: "Memakai mask Y² agar penyesuaian lebih kuat di area terang. Y dibatasi ke 0–1 sebelum dipakai sebagai mask. Nilai negatif mengurangi highlights.",
    formula: "tambahan = highlights × 0,9 × Y²",
    example:
      "Y = 0,8 dan highlights +50 menghasilkan tambahan +28,8; pada Y = 0,2 hanya +1,8.",
  },
  shadows: {
    how: "Memakai mask (1 − Y)² agar penyesuaian lebih kuat di area gelap. Nilai positif membuka detail bayangan dan nilai negatif menggelapkannya.",
    formula: "tambahan = shadows × 0,9 × (1 − Y)²",
    example:
      "Y = 0,2 dan shadows +50 menghasilkan tambahan +28,8; pada Y = 0,8 hanya +1,8.",
  },
  warmth: {
    how: "Menambah kanal merah dan mengurangi kanal biru dengan besar yang sama. Kanal hijau tidak diubah oleh langkah ini. Nilai negatif memberi arah perubahan sebaliknya.",
    formula: "R baru = R + warmth × 0,6; B baru = B − warmth × 0,6",
    example:
      "Warmth +20 menambah merah sebanyak 12 dan mengurangi biru sebanyak 12.",
  },
};
export const methodGuides: Record<string, Explanation> = {
  tune: {
    how: "Semua slider Poles Gambar diterapkan dalam satu loop piksel: kecerahan, kontras, penyesuaian tonal, warmth, lalu saturasi. Setiap pengaturan punya fungsi sendiri; nilai slider digabung dalam satu slot Flow. Kanal alpha disalin dari sumber.",
    formula:
      "RGB → brightness → contrast → ambience + shadows + highlights → warmth → saturation → clamp 0–255",
    example:
      "Mengubah Kecerahan lalu Kontras memperbarui dua parameter dalam filter Poles Gambar yang sama. Pilih bagian kode di atas untuk melihat penjelasan dan fungsi setiap pengaturan.",
  },
  negative: {
    how: "Membalik intensitas setiap kanal, lalu mencampurnya dengan sumber sesuai persentase efek.",
    formula: "hasil = kanal + (255 − 2 × kanal) × intensitas / 100",
    example: "Kanal 20 pada intensitas 100% menjadi 235; pada 0% tetap 20.",
  },
  grayscale: {
    how: "Menghitung luminance berbobot RGB, lalu mencampur masing-masing kanal menuju nilai abu-abu tersebut.",
    formula:
      "Y = 0,299R + 0,587G + 0,114B; hasil = kanal + (Y − kanal) × intensitas / 100",
    example: "RGB (20, 100, 240) menjadi sekitar (92, 92, 92) pada 100%.",
  },
  gamma: {
    how: "Memetakan intensitas dengan fungsi pangkat. Nilai gamma lebih besar dari 1 mencerahkan midtone; nilai lebih kecil dari 1 menggelapkannya.",
    formula: "hasil = 255 × (kanal / 255)^(1 / gamma)",
    example:
      "Gamma 1,00 tidak mengubah intensitas. Slider internal 120 ditampilkan sebagai gamma 1,20.",
  },
  threshold: {
    how: "Mengubah luminance menjadi hitam atau putih. Luminance dibulatkan terlebih dahulu agar batas ambang konsisten.",
    formula: "hasil = round(0,299R + 0,587G + 0,114B) ≥ ambang ? 255 : 0",
    example:
      "Luminance 128 dengan ambang 128 menjadi putih; ambang 129 membuatnya hitam.",
  },
  gaussian: {
    how: "Mengalikan piksel tetangga dengan kernel Gaussian 3×3. Piksel tengah memiliki bobot terbesar. Slider mengatur jumlah pengulangan, bukan ukuran kernel.",
    formula: "kernel = [1 2 1; 2 4 2; 1 2 1] / 16",
    example:
      "Satu pass menghaluskan gambar sekali. Tiga pass menjalankan kernel yang sama tiga kali. Tepi gambar menggunakan piksel batas terdekat.",
  },
  box: {
    how: "Mengganti piksel dengan rata-rata sembilan piksel dalam lingkungan 3×3. Semua tetangga punya bobot sama.",
    formula: "hasil = jumlah 9 piksel tetangga / 9",
    example:
      "Jika satu piksel bernilai 90 dan delapan tetangga bernilai 0, hasil rata-ratanya 10.",
  },
  median: {
    how: "Mengumpulkan intensitas tetangga per kanal, mengurutkannya, lalu mengambil nilai tengah. Cocok untuk mengurangi noise impuls.",
    formula: "hasil = median(nilai piksel tetangga)",
    example:
      "Pada lingkungan 3×3 dengan delapan nilai 0 dan satu nilai 255, median adalah 0. Kernel 5×5 mencakup 25 nilai.",
  },
  sharpen: {
    how: "Memperkuat pusat piksel dan mengurangi empat tetangga langsung. Kekuatan 0 menghasilkan kernel identitas.",
    formula: "a = kekuatan / 100; kernel = [0 −a 0; −a 1+4a −a; 0 −a 0]",
    example:
      "Pada kekuatan 50%, bobot pusat menjadi 3 dan bobot tiap tetangga langsung −0,5.",
  },
  sobel: {
    how: "Mengubah gambar ke grayscale, lalu menghitung gradien horizontal dan vertikal dengan kernel Sobel. Magnitudo di bawah ambang dibuang.",
    formula:
      "magnitudo = √(Gx² + Gy²); respons = magnitudo < ambang ? 0 : min(255, magnitudo)",
    example:
      "Area seragam memiliki gradien mendekati 0. Menaikkan ambang menyisakan tepi yang lebih kuat.",
  },
  prewitt: {
    how: "Menghitung gradien dengan kernel Prewitt. Berbeda dari Sobel, bobot tetangga pada arah gradien tidak diperbesar di baris tengah.",
    formula: "Gx: [−1 0 1; −1 0 1; −1 0 1]; Gy: [−1 −1 −1; 0 0 0; 1 1 1]",
    example:
      "Untuk ramp horizontal 0, 10, 20 yang sama di tiga baris, magnitudo piksel tengah adalah 60. Ambang 61 membuang respons itu.",
  },
  laplacian: {
    how: "Menghitung turunan kedua dengan empat tetangga langsung. Respons bertanda dipertahankan sampai diambil nilai absolutnya, baru dibatasi ke 0–255.",
    formula: "kernel = [0 1 0; 1 −4 1; 0 1 0]; magnitudo = |hasil konvolusi|",
    example:
      "Piksel tengah 100 dengan empat tetangga 0 menghasilkan −400. Nilai absolutnya 400, lalu dibatasi menjadi 255.",
  },
  equalize: {
    how: "Membuat histogram luminance dan cumulative distribution function (CDF). CDF digunakan untuk memetakan luminance baru; selisihnya ditambahkan pada RGB sesuai intensitas efek.",
    formula:
      "Y baru = (CDF(Y) − CDF minimum) / (jumlah piksel − CDF minimum) × 255",
    example:
      "Gambar seragam tetap dipertahankan agar tidak terjadi pembagian dengan nol. Intensitas 0% mempertahankan sumber.",
  },
};
