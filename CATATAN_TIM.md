# Catatan serah terima: redesain Suapan Pertama

## Sudah diterapkan di kode
- Palet, font, token warna utama, ornamen bunga nonaktif
- Hero beranda, kartu produk, navigasi bawah, bar keranjang
- Tombol menempel di ponsel: detail produk, keranjang, checkout
- Skeleton loading, lazy load halaman, dialog konfirmasi, form dan tabel
- Judul halaman seragam, garis judul section, tombol kategori katalog lebih besar di ponsel, ilustrasi rantang

- Progres pesanan di halaman pelacakan, rincian biaya ringkas di checkout ponsel

## Belum
- Tata ulang layout: checkout, pembayaran, pelacakan, profil, katalog, admin, section beranda
- Riset pengguna dan audit kompetitor yang mendalam
- Production build, pengecekan tipe penuh, uji browser dan aksesibilitas

## Moodboard (tertulis)
- Dunia visual: dapur rumah, rantang susun, meja makan siang
- Warna: burgundy #6E2432, terracotta #A84A2A, ivory #F7F1E6, tinta #33221C
- Huruf: Newsreader untuk judul, Figtree untuk isi
- Foto: cahaya alami, tekstur makanan jelas, sudut 45 derajat atau dari atas

## Catatan kompetitor (awal, dari ringkasan artikel, situsnya tidak diuji)
- Kulina: pre-order sehari sebelumnya, pilihan waktu antar, bisa melewati hari
  Sumber: https://glints.com/id/lowongan/startup-katering/ dan https://www.gramedia.com/blog/rekomendasi-catering-online-temani-makan-siang-di-kantor/amp/
- Eatever: katering harian sampai nasi kotak dan buffet, untuk individu dan perusahaan
- Informasi artikel bisa sudah lama; cek ulang sebelum dipakai

## Pembagian tugas yang disarankan
- Developer: jalankan `bun install && bun run lint && bun run build`, perbaiki error
- QA: satu pesanan penuh di ponsel dan desktop, lalu alur admin
- Konten/pemilik: pastikan ulasan asli, siapkan foto makanan sendiri
- Desainer: tinjau checkout, pelacakan, dan admin
