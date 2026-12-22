# The Well-Being Journal — PWB Dashboard

Dashboard statis berbasis HTML, CSS, dan JavaScript untuk menyajikan hasil analisis deskriptif Psychological Well-Being. Tidak memerlukan Python atau Streamlit.

## Isi paket
- `index.html` — struktur halaman dashboard.
- `style.css` — tampilan scrapbook pastel.
- `script.js` — filter, visualisasi, tabel, dan fitur unduh.
- `data.js` — dataset olahan yang disertakan langsung agar data tetap terbaca saat website dibuka.
- `data.csv` — salinan dataset olahan dalam format CSV.
- `data_dictionary.csv` — penjelasan variabel utama pada dataset.

## Menjalankan di komputer
1. Ekstrak ZIP.
2. Buka folder menggunakan Visual Studio Code.
3. Jalankan `index.html` dengan ekstensi Live Server.
4. Pastikan koneksi internet aktif untuk memuat Chart.js dan Google Fonts dari CDN.

Data sudah disertakan melalui `data.js`, sehingga tidak perlu mengambil CSV dari server. Pastikan `data.js` berada satu folder dengan `index.html`.

## Hosting dengan GitHub Pages
1. Buat repository GitHub baru.
2. Upload seluruh isi folder ke root repository (jangan upload file ZIP-nya saja).
3. Buka **Settings → Pages**.
4. Pilih **Deploy from a branch**, branch `main`, folder `/ (root)`, lalu Save.
5. Setelah deployment selesai, buka URL GitHub Pages.

## Isi dashboard
- Ringkasan jumlah responden, rata-rata PWB, rata-rata usia, dan jumlah asal daerah.
- Filter fakultas, jenis kelamin, usia, dan pencarian asal daerah.
- Profil responden.
- Distribusi skor rata-rata PWB.
- Perbandingan rata-rata enam dimensi.
- Distribusi jawaban 18 butir dan statistik deskriptif item.
- Tabel responden dengan ID anonim.
- Unduh dataset olahan dan ringkasan statistik item.

## Catatan untuk tim konsultasi
- Dashboard menggunakan 100 baris pada dataset olahan (`data.csv`/`data.js`).
- File sumber mentah yang tersedia sebelumnya memuat 101 baris dan kolom inisial nama serta timestamp. Karena itu, file mentah tersebut **tidak disertakan** dalam paket dashboard ini. Sebelum diserahkan kepada klien, anonimisasi file mentah dan rekonsiliasi perbedaan jumlah baris (101 pada sumber mentah vs 100 pada dataset olahan).
- Kolom skor total dan enam dimensi diambil dari dataset olahan. Dashboard tidak menghitung ulang reverse scoring atau pemetaan butir. Tim perlu memverifikasi kunci skoring, item unfavorable, pemetaan item ke dimensi, dan kriteria inklusi responden terhadap instrumen/protokol yang disepakati.
- Analisis bersifat deskriptif. Tidak dibuat kategori rendah/sedang/tinggi karena cut-off belum disediakan.
- Pastikan tidak ada identitas langsung atau informasi sensitif responden yang ikut dipublikasikan.

## File untuk klien
Paket ini adalah file website dan dataset olahan anonim untuk dashboard. File data mentah sebaiknya disiapkan sebagai berkas terpisah setelah dianonimkan, diperiksa izin pembagiannya, dan direkonsiliasi dengan dataset olahan.
