# System Requirement Specification dan Business Process Documentation

## Website Pemesanan Homemade Food / Catering (Customer Website dan Admin Dashboard)

**Versi dokumen:** 1.0 (draf awal untuk review) **Bahasa:** Indonesia **Nama usaha:** Dapur Rumahan (nama sementara, dapat diganti) **Pembaca:** pemilik usaha, developer frontend, developer backend, database engineer, UI/UX designer, QA

**Catatan penting sebelum membaca.** Dokumen ini disusun sebagai acuan pengembangan. Beberapa hal bergantung pada keputusan usaha atau verifikasi pihak ketiga, dan ditandai dengan label berikut:

- **\[KEPUTUSAN USAHA\]**: nilai atau kebijakan yang harus diputuskan pemilik (misalnya batas waktu pembatalan). Dokumen memberi nilai usulan sebagai titik awal.
- **\[VERIFIKASI PIHAK KETIGA\]**: dukungan integrasi yang belum boleh diasumsikan tersedia dan harus dipastikan ke penyedia payment gateway atau platform terkait sebelum implementasi.

---

## Daftar Isi

- BAB I: Pendahuluan dan Tujuan Sistem
- BAB II: Analisis Kebutuhan Sistem
- BAB III: Identifikasi Aktor dan Hak Akses
- BAB IV: Spesifikasi Fungsional Customer Website
- BAB V: Spesifikasi Shopping Cart, Checkout, dan Pembayaran
- BAB VI: Spesifikasi Admin Dashboard
- BAB VII: Alur Proses Bisnis dan Workflow
- BAB VIII: Use Case Diagram dan Activity Diagram
- BAB IX: Rancangan Database dan ERD
- BAB X: Business Rules, Validasi, dan Keamanan
- BAB XI: UI/UX dan Design System
- BAB XII: Prioritas Pengembangan dan Roadmap Implementasi
- BAB XIII: Kesimpulan dan Rekomendasi Pengembangan

---

## BAB I: PENDAHULUAN DAN TUJUAN SISTEM

### 1.1 Latar Belakang

Usaha masakan rumahan umumnya menerima pesanan lewat chat, media sosial, atau telepon. Cara ini cepat dimulai, tetapi mulai bermasalah ketika pesanan bertambah: menu harian sulit diinformasikan secara konsisten, stok dan kuota dicatat manual sehingga rawan terjual melebihi kapasitas dapur, pembayaran harus dicek satu per satu lewat mutasi rekening, dan pemilik tidak punya data penjualan yang rapi.

Website pemesanan dengan katalog, keranjang, checkout, pembayaran, dan pelacakan pesanan menyelesaikan masalah tersebut. Customer melihat menu yang benar-benar tersedia hari ini, memesan sendiri kapan saja, membayar dengan metode yang familiar, dan memantau pesanan. Admin mendapat satu tempat untuk mengelola menu, stok, pesanan, pembayaran, promosi, dan laporan.

### 1.2 Tujuan Sistem

Sistem bertujuan untuk:

1. Memungkinkan customer melihat katalog, menu hari ini, dan menu terbaru secara real time.
2. Memungkinkan customer memilih makanan, memasukkannya ke keranjang, melakukan checkout, memilih metode pembayaran, dan memantau status pesanan.
3. Memberi admin kendali penuh atas menu, stok, pesanan, pembayaran, promosi, konten website, dan laporan penjualan.
4. Mengurangi kesalahan manual: pesanan melebihi stok, pembayaran tidak terverifikasi, dan harga yang tidak konsisten.
5. Menyediakan jalur alternatif pemesanan melalui ShopeeFood dan GoFood tanpa mencampurnya dengan alur pembayaran website.

### 1.3 Ruang Lingkup

**Termasuk dalam lingkup:**

- Customer Website (responsif untuk desktop, tablet, mobile).
- Admin Dashboard (berbasis web, dioptimalkan untuk desktop dan tablet).
- Backend, database, dan integrasi payment gateway.
- Notifikasi transaksional dasar (WhatsApp atau email, bergantung pilihan penyedia).

**Di luar lingkup versi awal:**

- Aplikasi mobile native.
- Integrasi API resmi ke ShopeeFood dan GoFood (hanya tautan pengalihan).
- Sistem akuntansi lengkap dan manajemen karyawan/dapur multi-cabang.
- Fitur langganan katering mingguan otomatis (dipertimbangkan di Phase 3).

### 1.4 Definisi dan Istilah

| Istilah | Arti |
| --- | --- |
| Menu Hari Ini | Daftar menu yang dijual pada tanggal tertentu, dengan harga dan kuota harian sendiri |
| Pre-order | Pesanan untuk jadwal di masa depan (hari berikutnya atau tanggal tertentu) |
| Pickup | Customer mengambil pesanan sendiri di lokasi usaha |
| Delivery | Pesanan diantar ke alamat customer |
| Snapshot harga | Salinan harga, nama, dan diskon saat checkout yang disimpan di item pesanan |
| Payment Gateway (PG) | Penyedia layanan pembayaran online pihak ketiga |
| Webhook / Callback | Pemberitahuan otomatis dari PG ke server kita saat status pembayaran berubah |
| Idempotent | Operasi yang jika dijalankan berulang tetap menghasilkan efek yang sama |
| Rekonsiliasi | Pencocokan data transaksi di sistem dengan data dari PG |
| SRS | System Requirement Specification |

### 1.5 Asumsi Umum

1. Usaha berskala kecil sampai menengah dengan satu dapur dan satu lokasi pickup.
2. Pesanan website dikonfirmasi setelah pembayaran terverifikasi (lihat BR-05 di BAB X). Pesanan dengan pembayaran di tempat (COD) tidak termasuk MVP.
3. Seluruh harga dalam Rupiah (IDR), tanpa desimal.
4. Zona waktu operasional: WIB (UTC+7).
5. Kuota harian dan stok dikelola oleh admin, bukan dihitung otomatis dari bahan baku.

---

## BAB II: ANALISIS KEBUTUHAN SISTEM

### 2.1 Analisis Masalah dan Solusi

| No | Masalah usaha saat ini | Solusi dalam sistem |
| --- | --- | --- |
| 1 | Menu harian diumumkan manual lewat status/chat | Modul Today's Menu dan halaman Menu Hari Ini di homepage |
| 2 | Pesanan melebihi kapasitas masak | Kuota harian per menu dan validasi stok saat keranjang serta checkout |
| 3 | Bukti transfer harus dicek manual | Payment gateway dengan verifikasi otomatis lewat webhook |
| 4 | Customer bertanya "pesanan saya sampai mana" | Order tracking dengan status bertahap |
| 5 | Harga berubah, riwayat pesanan jadi kacau | Snapshot harga pada order item |
| 6 | Tidak tahu menu terlaris dan omzet | Sales analytics dan best seller otomatis |
| 7 | Customer lama harus mengulang pesan dari nol | Riwayat pesanan dan fitur pesan kembali |

### 2.2 Kebutuhan Fungsional (ringkas)

Kode **FR** merujuk pada kebutuhan fungsional yang diperinci di BAB IV sampai VI.

| Kode | Kebutuhan | Aktor | Prioritas |
| --- | --- | --- | --- |
| FR-C01 | Homepage dengan hero, promo, kategori, menu hari ini, menu terbaru, best seller, testimoni | Customer | MVP |
| FR-C02 | Katalog dengan pencarian, filter, dan pengurutan | Customer | MVP |
| FR-C03 | Detail makanan dengan jumlah dan catatan | Customer | MVP |
| FR-C04 | Keranjang dengan voucher dan ongkir | Customer | MVP |
| FR-C05 | Checkout delivery dan pickup, dengan jadwal | Customer | MVP |
| FR-C06 | Pembayaran QRIS dan Virtual Account | Customer | MVP |
| FR-C07 | Pembayaran ShopeePay | Customer | Phase 2 (tergantung verifikasi PG) |
| FR-C08 | Tombol pengalihan ShopeeFood dan GoFood | Customer | MVP (tautan sederhana) |
| FR-C09 | Order tracking | Customer | MVP |
| FR-C10 | Akun customer, alamat, riwayat, invoice, pesan ulang | Customer | MVP (dasar), Phase 2 (invoice PDF, pesan ulang) |
| FR-C11 | Review dan rating | Customer | Phase 2 |
| FR-A01 sampai FR-A16 | 16 modul admin (BAB VI) | Admin, Owner | MVP sebagian, sisanya Phase 2 dan 3 |

### 2.3 Kebutuhan Non-Fungsional

| Kategori | Kebutuhan | Ukuran yang dapat diuji |
| --- | --- | --- |
| Kinerja | Halaman utama dan katalog dimuat cepat di jaringan seluler | Largest Contentful Paint di bawah 2,5 detik pada 4G; gambar produk dikompres dan lazy-load |
| Ketersediaan | Website dapat diakses selama jam pemesanan | Target uptime 99% per bulan |
| Keamanan | Data pelanggan dan transaksi terlindungi | HTTPS wajib, password di-hash (bcrypt/argon2), tidak menyimpan data kartu, verifikasi signature webhook |
| Skalabilitas | Lonjakan pesanan saat jam makan siang | Sistem mampu menangani checkout bersamaan tanpa overselling (penguncian stok di level database) |
| Kegunaan | Mudah dipakai oleh pelanggan awam | Pemesanan dari homepage sampai pembayaran maksimal 5 langkah layar |
| Responsif | Nyaman di mobile (mayoritas pengguna) | Desain mobile-first, breakpoint dijelaskan di BAB XI |
| Aksesibilitas | Teks terbaca jelas | Kontras teks minimal WCAG AA (4,5:1) |
| Auditabilitas | Perubahan penting terlacak | Log aktivitas admin untuk perubahan harga, stok, status pesanan, dan pengaturan |
| Pemeliharaan | Mudah dikembangkan | Pemisahan frontend, API backend, dan database; dokumentasi API |
| Pencadangan | Data tidak hilang | Backup database harian, retensi minimal 14 hari |

### 2.4 Batasan dan Ketergantungan

1. **Payment gateway.** Metode QRIS, Virtual Account, dan ShopeePay tidak otomatis tersedia di semua penyedia. Lihat tabel verifikasi di BAB V bagian 5.9. **\[VERIFIKASI PIHAK KETIGA\]**
2. **ShopeeFood dan GoFood.** Hanya berupa tautan ke halaman toko di platform masing-masing. Pesanan, pembayaran, dan pengiriman di sana dikelola oleh platform, bukan oleh sistem ini. Status pesanan marketplace tidak tersinkronisasi otomatis ke dashboard (kecuali ada kerja sama atau API resmi yang kelak terverifikasi).
3. **Ongkos kirim.** Perhitungan awal memakai zona wilayah atau tarif tetap yang diatur admin. Perhitungan berbasis jarak peta memerlukan layanan peta berbayar dan masuk Phase 2.
4. **Notifikasi WhatsApp.** Pengiriman otomatis lewat WhatsApp Business API memerlukan penyedia resmi dan biaya. Versi awal dapat memakai tautan klik-untuk-chat. **\[VERIFIKASI PIHAK KETIGA\]**

### 2.5 Prinsip Konsistensi Lintas Modul

Untuk menghindari kontradiksi antara alur customer, pembayaran, stok, dan pesanan, dokumen ini memegang lima prinsip:

1. **Satu sumber kebenaran status pembayaran:** hanya webhook yang terverifikasi (atau pengecekan status langsung ke PG) yang boleh mengubah pembayaran menjadi "Berhasil". Klik tombol di browser customer tidak pernah dianggap bukti bayar.
2. **Stok ditahan saat checkout, dipotong permanen saat bayar berhasil, dikembalikan saat batal atau kedaluwarsa.** Rinciannya ada di BAB V bagian 5.6.
3. **Harga pesanan adalah snapshot.** Perubahan harga setelah checkout tidak memengaruhi pesanan lama.
4. **Status pesanan hanya maju lewat transisi yang sah** (lihat state machine di BAB VII).
5. **Setiap perubahan penting tercatat** (siapa, kapan, dari nilai apa ke nilai apa).

---

## BAB III: IDENTIFIKASI AKTOR DAN HAK AKSES

### 3.1 Daftar Aktor

| Aktor | Deskripsi | Cara akses |
| --- | --- | --- |
| Pengunjung (Guest) | Orang yang belum login. Dapat melihat menu, mencoba keranjang, dan (opsional) checkout tanpa akun | Customer Website |
| Customer | Pengguna terdaftar. Memiliki profil, alamat tersimpan, riwayat pesanan | Customer Website |
| Admin | Staf operasional yang mengelola menu, stok, pesanan, pelanggan, konten | Admin Dashboard |
| Owner | Pemilik usaha. Memiliki seluruh hak Admin ditambah laporan keuangan penuh, pengaturan sistem, dan manajemen akun admin | Admin Dashboard |
| Payment Gateway (aktor sistem) | Sistem eksternal yang mengirim webhook status pembayaran | API/Webhook |
| Scheduler (aktor sistem) | Proses terjadwal: kedaluwarsa pesanan, pengingat stok, reset kuota harian | Internal |

**Keputusan desain:** checkout sebagai guest **\[KEPUTUSAN USAHA\]**. Usulan: izinkan guest checkout dengan nomor WhatsApp wajib, karena mengurangi hambatan pesan pertama. Pelacakan pesanan guest memakai nomor pesanan dan nomor WhatsApp. Customer yang mendaftar mendapat riwayat dan alamat tersimpan.

### 3.2 Matriks Hak Akses (CRUD dan Pemantauan)

Keterangan: **C** = Create, **R** = Read/lihat, **U** = Update, **D** = Delete, **M** = Monitor/laporan, tanda minus = tidak ada akses. "Own" berarti hanya data milik sendiri.

| Modul / Fitur | Guest | Customer | Admin | Owner |
| --- | --- | --- | --- | --- |
| Homepage, katalog, detail menu | R | R | R | R |
| Keranjang | C, R, U, D (sesi) | C, R, U, D (own) | - | - |
| Checkout dan pembayaran | C (nomor WA wajib) | C (own) | - | - |
| Order tracking | R (via no. pesanan + WA) | R (own) | R semua | R semua |
| Profil dan alamat | - | C, R, U, D (own) | R | R |
| Riwayat pesanan dan invoice | - | R (own) | R semua | R semua |
| Review dan rating | - | C, R (own, setelah pesanan selesai) | R, U (moderasi), D | R, U, D |
| Menu Management | - | - | C, R, U, D | C, R, U, D |
| Today's Menu, New Arrivals, Best Seller | - | - | C, R, U, D | C, R, U, D |
| Category Management | - | - | C, R, U, D | C, R, U, D |
| Order Management (ubah status) | - | - | R, U | R, U |
| Pembatalan dan refund pesanan | - | Ajukan batal (sesuai kebijakan) | R, U (proses batal) | R, U, setujui refund di atas batas |
| Payment Management | - | - | R | R, U (rekonsiliasi), M |
| Inventory Management | - | - | C, R, U | C, R, U |
| Promotion Management | - | - | C, R, U, D | C, R, U, D |
| Customer Management | - | - | R, U (terbatas) | R, U, D |
| Delivery Management | - | - | C, R, U | C, R, U, D |
| Content Management | - | - | C, R, U, D | C, R, U, D |
| Sales Analytics | - | - | R (ringkasan operasional) | R, M (lengkap, termasuk pendapatan bersih) |
| Settings sistem dan payment | - | - | R | C, R, U |
| Manajemen akun admin dan peran | - | - | - | C, R, U, D |
| Log aktivitas | - | - | R (milik sendiri) | R (semua) |

**Catatan:** Admin tidak dapat menghapus data transaksi (pesanan dan pembayaran). Pesanan yang salah dibatalkan dengan status, bukan dihapus, demi jejak audit. Hapus menu bersifat *soft delete* (disembunyikan) jika menu sudah pernah terjual.

### 3.3 Autentikasi dan Sesi

| Aspek | Ketentuan |
| --- | --- |
| Registrasi customer | Nama, nomor WhatsApp, email (opsional), password. Verifikasi nomor via OTP **\[VERIFIKASI PIHAK KETIGA\]** pada Phase 2; MVP cukup verifikasi email atau tanpa verifikasi dengan pembatasan rate |
| Login customer | Nomor WhatsApp atau email + password |
| Login admin | Email + password, terpisah dari customer, disarankan 2FA untuk Owner |
| Sesi | Token berumur terbatas, logout otomatis setelah tidak aktif (admin: 30 menit) |
| Lupa password | Tautan reset berumur singkat melalui email |
| Pembatasan percobaan | Maksimal 5 percobaan login gagal, lalu jeda 15 menit |

---

## BAB IV: SPESIFIKASI FUNGSIONAL CUSTOMER WEBSITE

Bab ini menjelaskan sepuluh fitur customer. Untuk setiap fitur dijabarkan fungsi, tujuan, informasi yang ditampilkan, interaksi, validasi, dan skenario. Detail keranjang, checkout, dan pembayaran (fitur 4 sampai 7) diperdalam di BAB V.

### 4.1 Homepage

**Fungsi dan tujuan.** Pintu masuk utama. Tujuannya membuat pengunjung langsung paham apa yang dijual hari ini, percaya pada usaha, dan bergerak ke pemesanan dalam satu atau dua klik.

**Susunan section (urutan dari atas):**

| No | Section | Isi | Sumber data |
| --- | --- | --- | --- |
| 1 | Navigasi atas | Logo, menu (Beranda, Menu, Tentang, Kontak), pencarian, ikon keranjang dengan jumlah item, tombol Masuk/Akun | Statis dan sesi |
| 2 | Hero | Foto makanan unggulan, headline hangat, tombol "Pesan Sekarang" dan "Lihat Menu Hari Ini", info jam operasional hari ini | Content Management |
| 3 | Banner promosi | Satu atau beberapa banner berputar (maksimal 5), tautan ke promo atau kategori | Content/Promotion Management |
| 4 | Kategori makanan | Ikon atau kartu kategori (Nasi Box, Lauk, Kue Basah, Snack, Minuman, dll.) | Category Management |
| 5 | Menu Hari Ini | Kartu produk yang dijual pada tanggal berjalan, dengan sisa kuota | Today's Menu |
| 6 | Menu Terbaru | Produk dengan label New Arrival yang masih aktif | New Arrivals |
| 7 | Best Seller | Produk terlaris (otomatis dan/atau manual) | Best Seller |
| 8 | Rekomendasi | Pilihan admin atau produk terkait kebiasaan pesan (Phase 2 untuk personalisasi) | Menu Management |
| 9 | Testimoni | Ulasan terpilih dengan rating dan nama (disamarkan sebagian) | Review Management |
| 10 | Informasi usaha | Cerita singkat, alamat, jam operasional, area layanan, tautan sosial media | Content Management |
| 11 | Tombol marketplace | Tombol "Pesan via ShopeeFood" dan "Pesan via GoFood" (tampil bila tautan diaktifkan) | Settings |
| 12 | Footer | Kontak, tautan kebijakan (privasi, pembatalan, syarat), metode pembayaran yang diterima, sosial media | Content Management |

**Interaksi.** Klik kartu produk membuka detail; tombol "+ Keranjang" pada kartu menambah satu porsi (untuk produk tanpa opsi wajib); klik kategori membuka katalog terfilter.

**Validasi dan aturan tampilan.**

- Menu Hari Ini hanya menampilkan produk yang jadwalnya mencakup tanggal berjalan dan status aktif. Bila kosong, tampilkan pesan ramah dan arahkan ke menu pre-order.
- Produk kuota habis tetap tampil dengan label "Habis" dan tombol nonaktif (tidak disembunyikan, agar customer tahu menu tersebut laris).
- Di luar jam operasional, tampil penanda "Sedang tutup, pesan untuk jadwal berikutnya".

**Skenario.** Bu Rina membuka website pukul 09.30 dari ponsel. Ia melihat Menu Hari Ini: Nasi Ayam Bakar Madu, Soto Betawi, Pempek Kapal Selam. Ia menekan "+ Keranjang" pada Soto Betawi, lalu ikon keranjang menampilkan angka 1.

### 4.2 Katalog Makanan

**Fungsi dan tujuan.** Menampilkan seluruh produk aktif agar customer dapat menjelajah, mencari, menyaring, dan membandingkan.

**Informasi pada kartu produk:** foto utama, nama, harga (dan harga coret bila ada diskon), label (Baru, Best Seller, Pedas, Vegetarian, Halal sesuai data usaha, Habis), rating rata-rata, deskripsi singkat satu baris, indikator stok (misalnya "Sisa 5" saat stok kurang dari ambang tampil), tombol tambah.

| Kemampuan | Spesifikasi |
| --- | --- |
| Kategori | Tab atau chip kategori; satu produk dapat berada di satu kategori utama (lihat ERD) |
| Pencarian | Pencarian teks pada nama dan deskripsi, toleran huruf besar kecil, dengan saran otomatis (Phase 2); hasil kosong menampilkan saran kategori |
| Filter | Kategori, rentang harga, label (baru, best seller, promo), ketersediaan (tampilkan yang tersedia saja), tanggal tersedia |
| Pengurutan | Terbaru, harga terendah, harga tertinggi, terlaris, rating tertinggi |
| Paginasi | Muat bertahap (infinite scroll atau tombol "Muat lebih banyak"), 12 produk per muatan |
| Pilih tanggal | Pemilih tanggal untuk melihat menu yang tersedia pada tanggal tertentu (pre-order) |

**Validasi.** Parameter filter dan urutan divalidasi di server; rentang harga minimal tidak boleh melebihi maksimal; kata kunci dibatasi panjangnya dan disanitasi.

**Skenario.** Pak Doni mencari "ayam", memilih filter "Tersedia" dan urut "Harga terendah". Sistem menampilkan Ayam Goreng Kremes, Nasi Ayam Bakar Madu, dan Ayam Betutu, dengan Ayam Betutu berlabel Habis di bagian akhir.

### 4.3 Detail Makanan

**Fungsi dan tujuan.** Memberi informasi cukup bagi customer untuk memutuskan membeli.

**Informasi yang ditampilkan:** galeri foto (maksimal 5), nama, kategori, harga normal dan harga hari ini (bila ada harga harian), deskripsi lengkap, komposisi/bahan utama dan informasi alergen bila diisi admin, ukuran porsi, tingkat kepedasan (jika relevan), ketersediaan dan sisa kuota untuk tanggal terpilih, rating dan ulasan, produk terkait.

**Interaksi.**

- Pemilih tanggal pesanan (default hari ini bila tersedia; jika tidak, tanggal terdekat yang tersedia).
- Pemilih jumlah (stepper minus dan plus, manual input angka).
- Kolom catatan khusus (contoh: "sambal dipisah", maksimal 150 karakter).
- Tombol "Tambah ke Keranjang" dan "Beli Sekarang" (langsung ke checkout, Phase 2).

**Validasi.**

| Aturan | Perilaku |
| --- | --- |
| Jumlah minimal 1 | Tombol minus berhenti di 1 |
| Jumlah melebihi sisa stok/kuota | Jumlah dibatasi ke sisa dan muncul pesan "Sisa hanya X porsi" |
| Minimal pemesanan (jika diatur admin) | Pesan "Minimal pemesanan X porsi" |
| Catatan berisi skrip atau tag | Disanitasi; hanya teks biasa |
| Produk nonaktif atau habis | Tombol tambah nonaktif, tersedia opsi "Beri tahu saya" (Phase 3) |

**Skenario.** Mba Sari membuka Nasi Ayam Bakar Madu, memilih tanggal besok, jumlah 3, menulis "1 porsi tanpa sambal", lalu menekan Tambah ke Keranjang. Karena jumlah dan catatan berbeda tiap pesanan, catatan melekat pada baris keranjang, bukan pada produk.

### 4.4 Shopping Cart, Checkout, Payment Gateway, dan Marketplace (ringkasan)

Tiga fitur berikut diperinci penuh di BAB V:

| Fitur | Ringkasan | Rujukan |
| --- | --- | --- |
| Shopping Cart | Menampung item, ubah jumlah, hapus, catatan, voucher, estimasi ongkir, total | BAB V bagian 5.1 sampai 5.4 |
| Checkout | Data penerima, delivery atau pickup, jadwal, catatan, ringkasan, membuat pesanan | BAB V bagian 5.5 sampai 5.7 |
| Payment Gateway | QRIS, Virtual Account, ShopeePay | BAB V bagian 5.8 sampai 5.12 |
| Marketplace | Pengalihan ke ShopeeFood dan GoFood (bukan payment) | BAB V bagian 5.13 |

### 4.5 Order Tracking

**Fungsi dan tujuan.** Memberi transparansi status pesanan sehingga customer tidak perlu bertanya ke admin.

**Tahapan status yang tampil ke customer** (diselaraskan dengan state machine BAB VII):

| Status internal | Label ke customer | Keterangan tampil |
| --- | --- | --- |
| MENUNGGU\_PEMBAYARAN | Menunggu Pembayaran | Hitung mundur batas bayar, tombol "Bayar Sekarang" dan "Ganti Metode" |
| PEMBAYARAN\_BERHASIL | Pembayaran Diterima | Pembayaran terverifikasi, menunggu konfirmasi dapur |
| DIKONFIRMASI | Pesanan Dikonfirmasi | Pesanan diterima dapur untuk jadwal tertentu |
| DIPROSES | Sedang Dimasak | Dapur mulai mengolah |
| SIAP\_DIAMBIL | Siap Diambil | Hanya untuk pickup; tampil alamat dan jam ambil |
| DIKIRIM | Dalam Pengiriman | Hanya untuk delivery; tampil nama kurir/info kontak jika ada |
| SELESAI | Selesai | Mengaktifkan form review |
| DIBATALKAN | Dibatalkan | Beserta alasan dan status refund bila ada |
| KEDALUWARSA | Kedaluwarsa | Batas bayar terlewati, bisa pesan ulang |

**Tampilan.** Timeline vertikal dengan waktu tiap perubahan, ringkasan item, total, metode pembayaran, jadwal, dan alamat atau titik pickup. Pembaruan memakai polling berkala (setiap 15 sampai 30 detik) pada MVP, dan dapat ditingkatkan menjadi push realtime pada Phase 2.

**Akses.** Customer login melihat dari menu Pesanan Saya. Guest memasukkan nomor pesanan dan nomor WhatsApp yang dipakai saat checkout; sistem membatasi percobaan untuk mencegah penebakan.

**Skenario.** Setelah membayar QRIS, Bu Rina melihat status berubah ke "Pembayaran Diterima" dalam hitungan detik, lalu "Sedang Dimasak" sekitar satu jam sebelum jadwal antar, dan akhirnya "Dalam Pengiriman".

### 4.6 Customer Account

| Sub-fitur | Penjelasan | Validasi |
| --- | --- | --- |
| Profil | Nama, nomor WhatsApp, email, foto (opsional), ubah password | Nomor WA unik, format Indonesia (diawali 08 atau +62, dinormalkan ke 62...) |
| Alamat | Beberapa alamat tersimpan, satu alamat utama, label (Rumah, Kantor), patokan, catatan kurir | Wajib: nama penerima, telepon, alamat lengkap, kecamatan/wilayah (untuk ongkir) |
| Riwayat pesanan | Daftar pesanan dengan filter status dan rentang tanggal | Hanya milik akun sendiri |
| Invoice | Dokumen ringkasan transaksi dapat diunduh (PDF, Phase 2); MVP berupa halaman cetak | Hanya tersedia untuk pesanan dibayar |
| Pesan kembali | Tombol "Pesan Lagi" menyalin item pesanan lama ke keranjang | Item yang habis atau berubah harga ditandai, harga memakai harga terkini bukan snapshot lama |
| Hapus akun | Permintaan hapus data pribadi, data transaksi dianonimkan (bukan dihapus) demi kebutuhan pembukuan | Konfirmasi password |

**Skenario.** Pak Doni menekan "Pesan Lagi" pada pesanannya minggu lalu. Dua dari tiga item masuk keranjang, satu ditandai "Tidak tersedia hari ini" dan ia diminta memilih tanggal lain atau menghapusnya.

### 4.7 Review dan Rating

**Fungsi dan tujuan.** Membangun kepercayaan dan memberi umpan balik kualitas ke pemilik.

| Aspek | Ketentuan |
| --- | --- |
| Siapa boleh | Hanya customer pemilik pesanan berstatus SELESAI |
| Cakupan | Rating bintang 1 sampai 5 per produk dalam pesanan, komentar teks opsional (maksimal 500 karakter), foto opsional (Phase 2) |
| Batas waktu | Dapat diberikan sampai 14 hari setelah pesanan selesai **\[KEPUTUSAN USAHA\]** |
| Jumlah | Satu ulasan per produk per pesanan; dapat disunting dalam 24 jam |
| Moderasi | Ulasan baru langsung tampil atau menunggu persetujuan admin **\[KEPUTUSAN USAHA\]**; usulan: tampil langsung, admin dapat menyembunyikan ulasan yang melanggar |
| Tampilan | Rating rata-rata dan jumlah ulasan di kartu produk; daftar ulasan di detail produk; testimoni terpilih di homepage |

**Skenario.** Satu jam setelah pesanan selesai, customer menerima tautan ulasan. Ia memberi 5 bintang untuk Soto Betawi dan 4 bintang untuk Pempek dengan komentar "kuah gurih, cukonya kurang pedas".

---

## BAB V: SPESIFIKASI SHOPPING CART, CHECKOUT, DAN PEMBAYARAN

Bab ini adalah inti transaksi. Alurnya: **Keranjang → Checkout → Pesanan dibuat dan stok ditahan → Pembayaran → Verifikasi → Pesanan diproses.** Seluruh aturan stok, harga, dan status di bab ini menjadi acuan untuk bab lain.

### 5.1 Cara Produk Masuk ke Keranjang

**Penyimpanan keranjang.**

| Kondisi | Mekanisme |
| --- | --- |
| Guest | Keranjang disimpan di server dengan token sesi (cookie), berlaku 7 hari |
| Customer login | Keranjang terikat ke akun dan tersinkron antar perangkat |
| Guest lalu login | Keranjang guest digabung ke keranjang akun; item sama dijumlahkan, dibatasi sisa stok |

**Identitas baris keranjang.** Satu baris dibedakan oleh kombinasi **produk + tanggal layanan + catatan**. Contoh: Nasi Ayam Bakar Madu untuk tanggal 28 November dengan catatan "tanpa sambal" adalah baris terpisah dari Nasi Ayam Bakar Madu tanggal sama tanpa catatan. Ini penting agar dapur menerima instruksi yang benar dan agar kuota tiap tanggal dihitung terpisah.

**Alur tambah ke keranjang:**

1. Customer menekan Tambah ke Keranjang (dari kartu atau halaman detail).
2. Server memeriksa: produk aktif, tersedia pada tanggal layanan, jumlah tidak melebihi sisa stok atau kuota.
3. Jika lolos, baris dibuat atau jumlah baris yang sama ditambah.
4. Server menyimpan **harga acuan saat ini** pada baris keranjang hanya untuk tampilan. Harga final tetap dihitung ulang saat checkout.
5. Antarmuka menampilkan konfirmasi singkat (toast) dan memperbarui angka ikon keranjang.

**Keranjang tidak menahan stok.** Menaruh barang di keranjang tidak mengurangi stok siapa pun. Stok baru ditahan saat pesanan dibuat (bagian 5.6). Pilihan ini mencegah menu "terkunci" oleh keranjang yang ditinggalkan.

### 5.2 Perubahan Kuantitas, Hapus, dan Catatan

| Aksi | Perilaku | Validasi |
| --- | --- | --- |
| Tambah jumlah | Naik 1 per klik | Tidak boleh melebihi sisa stok/kuota tanggal tersebut |
| Kurangi jumlah | Turun 1 per klik | Jika menjadi 0, tanyakan konfirmasi hapus |
| Ketik jumlah manual | Menerima angka bulat | Min 1, maks sisa stok atau batas per pesanan (usulan 50) |
| Hapus baris | Menghapus satu produk dari keranjang | Konfirmasi ringan, ada opsi Urungkan beberapa detik |
| Ubah tanggal layanan | Memindahkan baris ke tanggal lain | Dicek ulang ketersediaan pada tanggal baru |
| Ubah catatan | Maksimal 150 karakter | Disanitasi, teks biasa |
| Kosongkan keranjang | Menghapus semua baris | Konfirmasi |

**Aturan tanggal campuran.** Satu pesanan hanya boleh memuat satu tanggal layanan agar pengiriman dan pembayaran sederhana. Jika keranjang berisi tanggal berbeda, sistem membagi tampilan per tanggal dan meminta customer checkout per tanggal (satu pesanan per tanggal). Ini menjaga konsistensi antara jadwal, kuota harian, dan pengiriman.

### 5.3 Validasi Stok

Pemeriksaan stok dilakukan di **empat titik**, karena stok berubah setiap saat:

| Titik | Tujuan | Jika gagal |
| --- | --- | --- |
| 1. Tambah ke keranjang | Mencegah memasukkan jumlah mustahil | Batasi jumlah, tampilkan sisa |
| 2. Buka keranjang dan checkout | Menangkap perubahan sejak item ditambahkan | Tandai baris bermasalah, minta sesuaikan |
| 3. Tekan Buat Pesanan (kritis) | Pemeriksaan final dengan penguncian database | Pesanan tidak dibuat, tampilkan baris yang bermasalah |
| 4. Setelah bayar berhasil | Konfirmasi komitmen stok yang sudah ditahan | Seharusnya tidak gagal karena stok sudah ditahan; bila PG mengirim bayar berhasil setelah reservasi kedaluwarsa, lihat bagian 5.11 |

**Rumus ketersediaan** (per produk per tanggal layanan):

`tersedia = kuota_total - terjual - ditahan`

Stok tidak boleh negatif. Pada titik 3, pengurangan dilakukan dalam satu transaksi database dengan penguncian baris (misalnya `SELECT ... FOR UPDATE` atau pembaruan bersyarat `UPDATE ... SET ditahan = ditahan + qty WHERE kuota_total - terjual - ditahan >= qty`), sehingga dua customer yang memesan porsi terakhir secara bersamaan tidak keduanya berhasil.

### 5.4 Perhitungan Subtotal, Diskon, Voucher, Ongkir, dan Total

**Urutan perhitungan (wajib dipatuhi frontend dan backend; backend yang menentukan hasil akhir):**

1. **Harga efektif per item** = harga harian (jika ada Daily Menu untuk tanggal tersebut), selain itu harga normal. Jika ada diskon produk aktif, harga efektif = harga setelah diskon produk.
2. **Subtotal item** = harga efektif × jumlah.
3. **Subtotal** = jumlah seluruh subtotal item.
4. **Diskon voucher** dihitung dari subtotal (lihat aturan di bawah).
5. **Ongkos kirim** dihitung dari wilayah (delivery) atau 0 (pickup).
6. **Diskon ongkir** dari voucher gratis ongkir (tidak boleh melebihi ongkos kirim).
7. **Total bayar** = subtotal - diskon voucher + ongkos kirim - diskon ongkir.

**Pembulatan.** Semua nilai dalam Rupiah bulat. Diskon persentase dibulatkan ke bawah ke Rupiah terdekat. Total tidak boleh negatif; minimal Rp0 (pesanan Rp0 tidak melewati payment gateway, lihat BR-19 di BAB X).

**Aturan voucher.**

| Aturan | Penjelasan |
| --- | --- |
| Jenis | Persentase (dengan batas maksimal diskon), nominal tetap, atau gratis ongkir |
| Syarat | Minimal belanja, periode berlaku, kuota total, batas pemakaian per customer, metode layanan (delivery/pickup), kategori produk tertentu (opsional) |
| Penggabungan | Satu voucher per pesanan. Diskon produk otomatis dan voucher dapat berlaku bersamaan kecuali voucher ditandai tidak dapat digabung **\[KEPUTUSAN USAHA\]** |
| Pemakaian | Voucher dihitung terpakai saat pesanan dibuat (kuota voucher ditahan) dan dikembalikan jika pesanan batal atau kedaluwarsa |
| Validasi ulang | Voucher diperiksa ulang saat Buat Pesanan, bukan hanya saat dimasukkan |

**Biaya lain.** Biaya layanan payment gateway dan pajak (misalnya PPN) tidak dimasukkan ke perhitungan standar. Jika usaha ingin membebankan biaya layanan ke customer atau memungut pajak, tambahkan baris terpisah yang disimpan di pesanan. **\[KEPUTUSAN USAHA\]** Usulan awal: biaya ditanggung usaha dan harga yang tampil adalah harga final.

### 5.5 Checkout: Data, Layanan, Jadwal, dan Validasi

**Bagian halaman checkout:**

| Bagian | Isi | Validasi |
| --- | --- | --- |
| 1. Informasi customer | Nama, nomor WhatsApp, email (opsional). Terisi otomatis jika login | Nama 2 sampai 60 karakter; nomor WA format Indonesia, dinormalkan; email berformat benar |
| 2. Jenis layanan | Pilihan Delivery atau Pickup | Wajib dipilih; opsi mengikuti pengaturan admin |
| 3. Alamat (delivery) | Pilih alamat tersimpan atau isi baru: penerima, telepon, alamat lengkap, kecamatan/wilayah, patokan | Wilayah harus masuk area layanan; wilayah di luar area ditolak dengan pesan jelas |
| 3b. Lokasi pickup | Alamat dan jam ambil usaha (hanya baca) | Pickup hanya pada jam operasional |
| 4. Jadwal | Tanggal dan slot waktu | Lihat aturan jadwal di bawah |
| 5. Catatan pesanan | Catatan umum (misalnya "titip ke satpam") | Maks 200 karakter |
| 6. Voucher | Kolom kode dan daftar voucher yang memenuhi syarat | Validasi server |
| 7. Ringkasan | Daftar item, subtotal, diskon, ongkir, total | Dihitung ulang server setiap ada perubahan |
| 8. Metode pembayaran | QRIS, Virtual Account (pilih bank), ShopeePay (jika aktif) | Hanya metode aktif yang tampil |
| 9. Persetujuan | Centang syarat dan kebijakan pembatalan | Wajib dicentang |

**Aturan jadwal.**

| Aturan | Nilai usulan | Keterangan |
| --- | --- | --- |
| Jam operasional | Ditentukan admin per hari (misalnya 07.00 sampai 20.00) | Slot hanya dalam jam operasional |
| Hari libur | Ditetapkan admin | Tanggal libur tidak dapat dipilih |
| Waktu tunggu minimum (lead time) | 3 jam untuk menu siap harian, 24 jam untuk pre-order | **\[KEPUTUSAN USAHA\]** |
| Pre-order maksimal | 7 hari ke depan | **\[KEPUTUSAN USAHA\]** |
| Slot | Interval 30 atau 60 menit | Mis. 11.00 sampai 12.00 |
| Kapasitas slot | Maks pesanan per slot | Menjaga dapur dan kurir tidak kewalahan |
| Cutoff harian | Pesanan hari ini ditutup pukul tertentu | Setelah itu hanya tanggal berikutnya |

**Slot penuh atau terlewat.** Jika slot yang dipilih penuh atau sudah lewat saat Buat Pesanan, sistem menolak dan menampilkan slot alternatif terdekat tanpa menghapus isian lain.

### 5.6 Proses Pembuatan Pesanan dan Reservasi Stok

Saat customer menekan **Buat Pesanan dan Bayar**, backend menjalankan langkah berikut **dalam satu transaksi database**:

1. Memeriksa idempotency key (bagian 5.7). Jika sudah ada pesanan dengan kunci yang sama, kembalikan pesanan tersebut.
2. Memvalidasi ulang semua: produk aktif, jadwal, wilayah, voucher, harga.
3. Menghitung ulang harga dan total dari data server (nilai dari browser diabaikan).
4. Mengunci dan menahan stok: menambah `ditahan` pada setiap produk dan tanggal. Jika ada yang gagal, seluruh transaksi dibatalkan.
5. Menahan kuota voucher dan slot jadwal.
6. Membuat `orders` (nomor unik, status MENUNGGU\_PEMBAYARAN, `expires_at`) dan `order_items` dengan **snapshot** nama, harga, diskon, dan catatan.
7. Mencatat `stock_movements` bertipe RESERVE.
8. Menyimpan transaksi, lalu (di luar transaksi) membuat permintaan pembayaran ke payment gateway.

**Jika pembuatan pembayaran di PG gagal** (PG tidak merespons), pesanan tetap berstatus menunggu dengan opsi Coba Lagi. Jika tetap gagal sampai batas waktu, pesanan dibatalkan otomatis dan reservasi dilepas.

**Format nomor pesanan:** `DR-YYMMDD-XXXXX` (misalnya `DR-261128-0042`), unik, dengan urutan harian atau kode acak yang tidak mudah ditebak. Nomor ini tampil ke customer dan dipakai sebagai referensi di PG.

**Perhitungan stok pada tiga peristiwa:**

| Peristiwa | tersedia | ditahan | terjual | Catatan pergerakan stok |
| --- | --- | --- | --- | --- |
| Pesanan dibuat | berkurang | +qty | tetap | RESERVE |
| Bayar berhasil | tetap | -qty | +qty | COMMIT |
| Batal, gagal, atau kedaluwarsa sebelum bayar | bertambah | -qty | tetap | RELEASE |
| Batal setelah bayar (disetujui admin) | bertambah (opsional, lihat BR-11) | tetap | -qty | RETURN |

Pengembalian stok setelah pembayaran tidak otomatis menambah stok jika makanan sudah dimasak. Admin memilih **kembalikan stok** atau **tidak kembalikan (sudah diproduksi)** saat membatalkan.

### 5.7 Pencegahan Pesanan Ganda

Pesanan ganda terjadi karena klik berulang, koneksi lambat, tombol Back, atau retry jaringan. Lapisan pencegahan:

| Lapisan | Mekanisme |
| --- | --- |
| Antarmuka | Tombol Buat Pesanan dinonaktifkan dan menampilkan loading setelah diklik |
| Idempotency key | Setiap sesi checkout membuat kunci unik (UUID) yang dikirim bersama permintaan. Server menyimpan kunci pada pesanan dengan batasan unik. Permintaan ulang dengan kunci sama mengembalikan pesanan yang sama |
| Kunci pesanan aktif | Jika customer sudah punya pesanan MENUNGGU\_PEMBAYARAN dengan isi keranjang identik (hash isi sama), tawarkan melanjutkan pesanan itu, bukan membuat baru |
| Satu pembayaran aktif per pesanan | Hanya satu permintaan pembayaran berstatus aktif untuk satu pesanan. Ganti metode berarti membatalkan yang lama (jika PG mengizinkan) lalu membuat yang baru |
| Keranjang | Keranjang dikosongkan atau dikunci setelah pesanan sukses dibuat |
| Webhook idempotent | Webhook yang sama diproses sekali (bagian 5.10) |
| Nomor pesanan unik | Batasan unik di database sebagai pengaman terakhir |

### 5.8 Contoh Simulasi Transaksi

**Konteks.** Bu Rina memesan untuk Sabtu, 28 November 2026, delivery ke Kecamatan Beji (Zona B, ongkir Rp12.000), slot 11.00 sampai 12.00. Voucher `HEMAT10`: diskon 10%, maksimal Rp15.000, minimal belanja Rp100.000.

| Produk | Harga normal | Harga efektif (28 Nov) | Jumlah | Subtotal item |
| --- | --- | --- | --- | --- |
| Nasi Ayam Bakar Madu | Rp35.000 | Rp35.000 | 2 | Rp70.000 |
| Soto Betawi | Rp32.000 | Rp30.000 (harga harian) | 1 | Rp30.000 |
| Pempek Kapal Selam | Rp18.000 | Rp18.000 | 3 | Rp54.000 |
| Es Teh Manis | Rp6.000 | Rp6.000 | 2 | Rp12.000 |
| **Subtotal** |  |  |  | **Rp166.000** |

**Perhitungan:**

- Diskon voucher: 10% × Rp166.000 = Rp16.600, dibatasi maksimal Rp15.000, jadi **diskon = Rp15.000**.
- Ongkos kirim: Rp12.000.
- **Total bayar** = 166.000 - 15.000 + 12.000 = **Rp163.000**.
- Jika memilih pickup: ongkir Rp0, total = 166.000 - 15.000 = **Rp151.000**.

**Validasi stok pada tanggal 28 November:**

| Produk | Kuota | Terjual | Ditahan | Tersedia | Dipesan | Hasil |
| --- | --- | --- | --- | --- | --- | --- |
| Nasi Ayam Bakar Madu | 20 | 14 | 2 | 4 | 2 | Lolos, tersedia menjadi 2 |
| Soto Betawi | 10 | 8 | 1 | 1 | 1 | Lolos, tersedia menjadi 0 (tampil Habis) |
| Pempek Kapal Selam | 15 | 5 | 0 | 10 | 3 | Lolos |
| Es Teh Manis | 30 | 12 | 0 | 18 | 2 | Lolos |

Seandainya Bu Rina memesan 2 Soto Betawi, sistem menolak dengan pesan "Sisa 1 porsi untuk Soto Betawi" dan meminta ia menyesuaikan.

**Pesanan dibuat dan dibayar:**

1. Pesanan `DR-261128-0042` dibuat, status MENUNGGU\_PEMBAYARAN, batas bayar 30 menit. Stok ditahan (RESERVE).
2. Bu Rina memilih QRIS Rp163.000. Kode QR muncul dengan hitung mundur.
3. Ia membayar 8 menit kemudian. PG mengirim webhook berhasil. Sistem memverifikasi tanda tangan dan nominal Rp163.000, lalu status menjadi PEMBAYARAN\_BERHASIL. Stok berpindah dari ditahan ke terjual (COMMIT). Voucher tercatat terpakai.
4. Admin mengonfirmasi, dapur memasak, kurir mengantar, status SELESAI.

**Bukti snapshot harga.** Minggu berikutnya harga Nasi Ayam Bakar Madu naik menjadi Rp37.000. Pesanan `DR-261128-0042` tetap menampilkan Rp35.000 per porsi dan total Rp163.000 karena tersimpan di `order_items`.

### 5.9 Spesifikasi Pembayaran

#### Perbedaan Dua Jalur Pemesanan

| Aspek | Pembayaran langsung di website | Pemesanan via ShopeeFood / GoFood |
| --- | --- | --- |
| Pihak yang menerima pembayaran | Usaha, melalui payment gateway yang kita integrasikan | Platform marketplace, lalu dana dicairkan ke usaha sesuai aturan platform |
| Pesanan tercatat di sistem kita | Ya, penuh (order, payment, stok) | Tidak otomatis. Hanya klik pengalihan yang dapat dicatat |
| Stok dan kuota | Dipotong otomatis oleh sistem | Tidak tersinkron otomatis, dikelola di platform |
| Status pesanan | Dikelola di Admin Dashboard | Dikelola di aplikasi merchant platform |
| Pengiriman | Dikelola usaha (kurir sendiri atau pickup) | Armada platform |
| Biaya | Biaya PG | Komisi dan biaya platform |
| Harga dan promo | Diatur di website | Diatur di platform dan bisa berbeda |
| Data pelanggan | Dimiliki usaha | Terbatas, dikuasai platform |

**Penting:** ShopeeFood dan GoFood **bukan payment gateway**. Keduanya adalah marketplace tempat transaksi dilakukan sepenuhnya di platform mereka. Sistem tidak memproses pembayaran, tidak menerima webhook pembayaran, dan tidak membuat order dari marketplace.

#### Matriks Verifikasi Dukungan Integrasi

Ketersediaan metode berbeda antar penyedia dan antar jenis akun merchant. Sebelum memilih penyedia, isi dan simpan matriks ini sebagai bukti.

| Item yang harus dipastikan | QRIS | Virtual Account | ShopeePay |
| --- | --- | --- | --- |
| Didukung oleh penyedia yang dipilih untuk jenis usaha kami | **\[VERIFIKASI PIHAK KETIGA\]** | **\[VERIFIKASI PIHAK KETIGA\]** | **\[VERIFIKASI PIHAK KETIGA\]** |
| Bank yang didukung untuk VA | - | **\[VERIFIKASI PIHAK KETIGA\]** | - |
| Pembuatan pembayaran dinamis lewat API | **\[VERIFIKASI PIHAK KETIGA\]** | **\[VERIFIKASI PIHAK KETIGA\]** | **\[VERIFIKASI PIHAK KETIGA\]** |
| Batas waktu kedaluwarsa dapat diatur, dan rentang minimum/maksimum | **\[VERIFIKASI PIHAK KETIGA\]** | **\[VERIFIKASI PIHAK KETIGA\]** | **\[VERIFIKASI PIHAK KETIGA\]** |
| Webhook/callback dan metode tanda tangan | **\[VERIFIKASI PIHAK KETIGA\]** | **\[VERIFIKASI PIHAK KETIGA\]** | **\[VERIFIKASI PIHAK KETIGA\]** |
| API cek status transaksi | **\[VERIFIKASI PIHAK KETIGA\]** | **\[VERIFIKASI PIHAK KETIGA\]** | **\[VERIFIKASI PIHAK KETIGA\]** |
| Dukungan refund lewat API atau manual | **\[VERIFIKASI PIHAK KETIGA\]** | **\[VERIFIKASI PIHAK KETIGA\]** | **\[VERIFIKASI PIHAK KETIGA\]** |
| Biaya per transaksi dan jadwal pencairan | **\[VERIFIKASI PIHAK KETIGA\]** | **\[VERIFIKASI PIHAK KETIGA\]** | **\[VERIFIKASI PIHAK KETIGA\]** |
| Persyaratan legalitas dan proses onboarding merchant | **\[VERIFIKASI PIHAK KETIGA\]** | **\[VERIFIKASI PIHAK KETIGA\]** | **\[VERIFIKASI PIHAK KETIGA\]** |
| Mode sandbox untuk pengujian | **\[VERIFIKASI PIHAK KETIGA\]** | **\[VERIFIKASI PIHAK KETIGA\]** | **\[VERIFIKASI PIHAK KETIGA\]** |

**Dampak jika suatu metode tidak didukung:** metode tersebut tidak ditampilkan di checkout. Sistem membaca daftar metode aktif dari konfigurasi (Payment Settings), sehingga tidak ada perubahan kode besar saat metode ditambah atau dicabut.

#### A. QRIS

| Tahap | Spesifikasi |
| --- | --- |
| Pembuatan kode | Setelah pesanan dibuat, backend meminta kode QRIS dinamis dari PG dengan nominal total, nomor pesanan sebagai referensi, dan waktu kedaluwarsa. Hasil (string QR atau gambar) disimpan di `payment_transactions` |
| Tampilan | Gambar QR, nominal, nama usaha, hitung mundur, petunjuk singkat, tombol Cek Status, dan tombol Ganti Metode |
| Batas waktu | Usulan 30 menit **\[KEPUTUSAN USAHA\]**, tidak boleh melebihi batas maksimal yang diizinkan PG |
| Verifikasi otomatis | Customer membayar lewat aplikasi bank atau dompet digital apa pun yang mendukung QRIS. PG mengirim webhook. Backend memverifikasi lalu memperbarui status |
| Pembaruan status | Halaman pembayaran melakukan polling ke server kita (bukan langsung ke PG) setiap beberapa detik dan beralih otomatis ke halaman sukses |
| Kedaluwarsa | Setelah batas waktu, QR tidak berlaku. Status menjadi KEDALUWARSA dan reservasi dilepas |

#### B. Virtual Account

| Tahap | Spesifikasi |
| --- | --- |
| Pemilihan bank | Customer memilih dari daftar bank yang terverifikasi didukung PG (bagian matriks) |
| Pembuatan nomor VA | Backend meminta VA ke PG untuk nominal tertentu. Nomor VA, bank, dan nominal disimpan dan ditampilkan dengan tombol Salin |
| Nominal | Nominal tertutup (harus sama persis). Pembayaran kurang atau lebih ditolak bank atau ditangani sesuai aturan PG **\[VERIFIKASI PIHAK KETIGA\]** |
| Batas waktu | Usulan 60 menit untuk makanan **\[KEPUTUSAN USAHA\]**. Batas lebih panjang (misalnya 24 jam) menahan stok terlalu lama dan tidak cocok untuk produk harian |
| Verifikasi otomatis | Webhook dari PG saat dana masuk. Backend memverifikasi dan memperbarui status |
| Petunjuk | Panduan bayar per bank (ATM, mobile banking) di bawah nomor VA |

#### C. ShopeePay

| Tahap | Spesifikasi |
| --- | --- |
| Prinsip | ShopeePay dipakai **hanya** sebagai metode bayar melalui payment gateway yang terverifikasi mendukungnya. Tidak ada koneksi langsung ke aplikasi Shopee tanpa penyedia |
| Alur | Customer memilih ShopeePay, backend membuat pembayaran ke PG, PG mengembalikan tautan atau deeplink pengalihan, customer menyelesaikan pembayaran di aplikasi ShopeePay, lalu kembali ke halaman status |
| Pengalihan balik | Halaman kembali (return URL) hanya menampilkan status yang dibaca dari server kita. **Tidak dianggap bukti bayar** |
| Verifikasi | Webhook dari PG. Cek status langsung sebagai cadangan |
| Prioritas | Phase 2, tergantung hasil verifikasi pada matriks di atas |

#### D. ShopeeFood dan GoFood (Pengalihan ke Marketplace)

| Aspek | Spesifikasi |
| --- | --- |
| Lokasi tombol | Homepage, footer, dan halaman keranjang (opsi "Lebih suka pesan lewat aplikasi?") |
| Mekanisme | Tombol membuka tautan toko di platform terkait pada tab baru. Tautan diatur admin di Settings, hanya tampil jika terisi dan aktif |
| Pencatatan | Sistem mencatat klik (waktu, platform, halaman asal, tanpa data pribadi) untuk analitik |
| Disclaimer | Teks pendek: "Anda akan diarahkan ke platform \[nama\]. Harga, promo, dan ongkir mengikuti platform tersebut." |
| Bukan transaksi website | Tidak membuat order, tidak mengurangi stok website, tidak mengirim webhook |
| Risiko stok | Karena stok tidak tersinkron, admin menutup menu secara manual di platform jika kuota harian habis, dan sebaliknya |
| Deeplink aplikasi | Pembukaan langsung aplikasi di ponsel **\[VERIFIKASI PIHAK KETIGA\]**; MVP cukup memakai tautan web biasa |
| Pencatatan penjualan marketplace | Phase 3: input manual atau impor laporan untuk analitik gabungan, ditandai dengan kanal "Marketplace" |

### 5.10 Webhook, Callback, dan Pencatatan Transaksi

**Istilah.** *Webhook/callback* adalah pemberitahuan server-ke-server dari PG ke endpoint kita. *Return URL* adalah halaman tempat browser customer dikembalikan setelah bayar. Hanya webhook (atau cek status server-ke-server) yang boleh menentukan hasil pembayaran.

```mermaid
sequenceDiagram
    participant C as Customer
    participant W as Website Frontend
    participant B as Backend
    participant PG as Payment Gateway
    participant DB as Database
    C->>W: Buat Pesanan dan pilih metode
    W->>B: POST checkout (idempotency key)
    B->>DB: Buat order + tahan stok
    B->>PG: Buat permintaan pembayaran
    PG-->>B: Detail pembayaran (QR / VA / link)
    B-->>W: Order + instruksi bayar
    C->>PG: Bayar lewat aplikasi bank/dompet
    PG->>B: Webhook status pembayaran
    B->>B: Verifikasi signature, nominal, order
    B->>DB: Catat transaksi + update status + commit stok
    B-->>PG: HTTP 200 OK
    W->>B: Polling status pesanan
    B-->>W: PEMBAYARAN_BERHASIL
    W-->>C: Halaman sukses
```

**Langkah pemrosesan webhook (berurutan):**

1. **Terima** di endpoint khusus (HTTPS), simpan payload mentah ke `payment_transactions` atau tabel log webhook sebelum diproses.
2. **Verifikasi keaslian**: periksa tanda tangan atau token sesuai dokumentasi PG, dan (jika disediakan) daftar IP asal. Jika gagal, tolak dan catat sebagai peringatan keamanan.
3. **Cari pembayaran** berdasarkan referensi unik (ID transaksi PG atau nomor pesanan). Jika tidak ditemukan, catat dan abaikan.
4. **Cek idempotensi**: kombinasi ID transaksi PG dan jenis event yang sudah pernah diproses dilewati dengan membalas 200.
5. **Validasi bisnis**: nominal harus sama persis dengan total pesanan, mata uang IDR, dan pesanan masih dalam status yang boleh menerima pembayaran.
6. **Ubah status** dalam satu transaksi database sesuai transisi yang sah (lihat bagian 5.11).
7. **Efek lanjutan**: commit stok, tandai voucher terpakai, kirim notifikasi ke customer dan admin.
8. **Balas HTTP 200 dengan cepat.** Pekerjaan berat (notifikasi) dijalankan asinkron lewat antrean.

**Penanganan khusus:**

| Situasi | Penanganan |
| --- | --- |
| PG mengirim ulang webhook (retry) | Diproses sekali berkat idempotensi |
| Urutan event terbalik (misalnya expired datang setelah paid) | Status akhir ditentukan oleh transisi sah dan stempel waktu PG; status berhasil tidak diturunkan menjadi kedaluwarsa |
| Server kita mati saat webhook | PG biasanya mencoba ulang **\[VERIFIKASI PIHAK KETIGA\]**. Sebagai cadangan, job berkala memeriksa status pembayaran pending langsung ke PG |
| Nominal tidak cocok | Pembayaran ditandai MISMATCH, pesanan tidak diproses, admin diberi tahu untuk ditangani manual |

**Pencatatan transaksi.** Setiap interaksi dengan PG dicatat sebagai baris di `payment_transactions` (permintaan, webhook, cek status, refund) dengan: ID pembayaran internal, ID dari PG, jenis event, status mentah dari PG, nominal, payload ringkas, waktu terima, dan hasil pemrosesan. Baris tidak pernah diubah atau dihapus (*append-only*). Status final pembayaran ada di `payments`.

### 5.11 Penanganan Pembayaran Gagal, Kedaluwarsa, dan Pending

| Status pembayaran | Arti | Perilaku sistem | Perilaku antarmuka | Stok dan voucher |
| --- | --- | --- | --- | --- |
| PENDING | Pembayaran dibuat, belum dibayar | Menunggu webhook sampai `expires_at`. Job cadangan mengecek status ke PG | Tampil instruksi, hitung mundur, tombol Cek Status dan Ganti Metode | Ditahan |
| BERHASIL | Dana diterima dan terverifikasi | Pesanan lanjut ke PEMBAYARAN\_BERHASIL | Halaman sukses, notifikasi | Stok di-COMMIT, voucher terpakai |
| GAGAL | Ditolak atau dibatalkan oleh PG atau bank | Pembayaran ditandai GAGAL. Pesanan tetap MENUNGGU\_PEMBAYARAN selama belum kedaluwarsa | Pesan jelas dan tombol Coba Lagi atau Ganti Metode | Tetap ditahan sampai kedaluwarsa agar customer dapat mencoba lagi |
| KEDALUWARSA | Melewati batas waktu | Scheduler mengubah pembayaran ke KEDALUWARSA dan pesanan ke KEDALUWARSA | Pesan kedaluwarsa, tombol Pesan Ulang | Stok di-RELEASE, voucher dikembalikan |
| DIBATALKAN | Customer atau admin membatalkan sebelum bayar | Pembayaran dibatalkan di PG jika bisa | Status Dibatalkan | RELEASE |
| MISMATCH | Nominal atau data tidak cocok | Ditahan untuk review admin | Pesanan menunggu verifikasi, ada kontak bantuan | Tetap ditahan |
| REFUNDED / PARTIAL\_REFUND | Dana dikembalikan | Dicatat dengan alasan dan pelaku | Status refund tampil di detail pesanan | Sesuai keputusan admin (BR-11) |

**Kasus bayar berhasil setelah pesanan kedaluwarsa (late payment).** Ini kasus nyata (customer membayar tepat di detik terakhir). Aturan: sistem memeriksa apakah stok masih tersedia. Jika ya, pesanan dihidupkan kembali dan diproses. Jika stok sudah diambil pesanan lain, pembayaran ditandai REFUND\_REQUIRED, admin menghubungi customer, dan dana dikembalikan. Customer tidak boleh kehilangan dana tanpa jejak.

**Pembayaran pending yang lama.** Pesanan MENUNGGU\_PEMBAYARAN tidak dibiarkan menggantung. Scheduler berjalan setiap menit untuk menandai yang lewat `expires_at` setelah terlebih dahulu mengecek status ke PG sekali lagi sebelum kedaluwarsa.

### 5.12 Keamanan Pembayaran dan Rekonsiliasi

**Keamanan pembayaran.**

| Kontrol | Penjelasan |
| --- | --- |
| HTTPS | Seluruh lalu lintas, termasuk endpoint webhook |
| Rahasia disimpan di server | Kunci API dan server key hanya di variabel lingkungan backend, tidak pernah di frontend atau repositori |
| Tidak menyimpan data kartu | Sistem tidak menerima atau menyimpan data kartu. Pembayaran ditangani halaman atau instrumen PG |
| Verifikasi webhook | Signature/token dan, bila ada, pembatasan IP |
| Validasi nominal di server | Nominal dibandingkan dengan total pesanan di database, bukan dari klien |
| Return URL tidak dipercaya | Parameter di URL balik diabaikan sebagai bukti bayar |
| Pembatasan laju (rate limiting) | Pada endpoint checkout, cek status, dan webhook |
| Penyamaran data | Log tidak menyimpan nomor lengkap yang sensitif |
| Pemisahan lingkungan | Sandbox untuk uji, produksi dengan kredensial terpisah |
| Akses terbatas | Hanya Owner yang dapat melihat dan mengubah konfigurasi pembayaran |
| Jejak audit | Perubahan manual status pembayaran oleh admin wajib beralasan dan tercatat |

**Rekonsiliasi transaksi.**

| Aspek | Spesifikasi |
| --- | --- |
| Tujuan | Memastikan data pembayaran di sistem sama dengan catatan PG dan dana yang masuk ke rekening usaha |
| Frekuensi | Otomatis harian (job malam) untuk transaksi hari sebelumnya, ditambah tinjauan mingguan oleh Owner |
| Sumber data pembanding | Laporan transaksi atau API daftar transaksi dari PG, dan laporan settlement. Ketersediaan format bergantung PG **\[VERIFIKASI PIHAK KETIGA\]** |
| Pencocokan | Berdasarkan ID transaksi PG dan nomor pesanan, lalu bandingkan nominal, status, dan waktu |
| Kategori selisih | (1) Ada di PG, tidak ada di sistem. (2) Ada di sistem berhasil, di PG tidak. (3) Nominal berbeda. (4) Status berbeda. (5) Selisih biaya/settlement |
| Penanganan | Halaman Rekonsiliasi di modul Payment Management menampilkan selisih. Admin menandai: dikoreksi, dijelaskan, atau dieskalasi ke PG |
| Keluaran | Laporan rekonsiliasi harian: jumlah transaksi, total sistem, total PG, selisih, daftar pengecualian |

### 5.13 Ringkasan Konsistensi Pembayaran, Stok, dan Pesanan

| Kejadian | Status pesanan | Status pembayaran | Stok |
| --- | --- | --- | --- |
| Pesanan dibuat | MENUNGGU\_PEMBAYARAN | PENDING | Ditahan |
| Webhook berhasil | PEMBAYARAN\_BERHASIL | BERHASIL | Terjual |
| Batas waktu lewat | KEDALUWARSA | KEDALUWARSA | Dilepas |
| Customer batal sebelum bayar | DIBATALKAN | DIBATALKAN | Dilepas |
| Admin batal setelah bayar | DIBATALKAN | REFUNDED atau REFUND\_REQUIRED | Sesuai pilihan admin |
| Pesanan selesai | SELESAI | BERHASIL | Terjual (tetap) |

---

## BAB VI: SPESIFIKASI ADMIN DASHBOARD

Admin Dashboard adalah pusat kendali usaha. Navigasinya dipisahkan dari Customer Website: sidebar kiri berisi modul, bar atas berisi pencarian cepat, notifikasi, dan menu akun. Setiap modul di bawah dijelaskan dengan format tetap: fungsi, subfitur, hak akses, input, output, proses bisnis, dan hubungan dengan modul lain. Kode **A01 sampai A16** dipakai sebagai rujukan.

**Kelompok sidebar (usulan):**

| Kelompok | Modul |
| --- | --- |
| Ringkasan | A01 Dashboard Overview |
| Katalog | A02 Menu, A03 Today's Menu, A04 New Arrivals, A05 Best Seller, A06 Category |
| Operasional | A07 Order, A09 Inventory, A12 Delivery |
| Keuangan | A08 Payment, A15 Sales Analytics |
| Pemasaran | A10 Promotion, A14 Content, A13 Review |
| Pelanggan dan sistem | A11 Customer, A16 Settings |

### A01. Dashboard Overview

| Aspek | Spesifikasi |
| --- | --- |
| Fungsi | Memberi gambaran kondisi usaha hari ini dalam satu layar agar admin tahu apa yang perlu ditangani sekarang |
| Subfitur | Kartu ringkasan (pesanan hari ini, pesanan perlu tindakan, pendapatan hari ini, transaksi pending, stok menipis); grafik penjualan 7 dan 30 hari; menu terlaris; daftar pesanan terbaru; daftar jadwal pengantaran terdekat; peringatan (pembayaran mismatch, stok minimum, pesanan lewat jadwal) |
| Hak akses | Admin: ringkasan operasional. Owner: ditambah pendapatan dan perbandingan periode |
| Input | Filter rentang tanggal (hari ini, 7 hari, 30 hari, kustom) |
| Output | Kartu, grafik garis dan batang, tabel singkat. Tautan cepat ke detail |
| Proses bisnis | Data dihitung dari pesanan berstatus berhasil bayar. Pendapatan hanya menghitung pesanan PEMBAYARAN\_BERHASIL ke atas dan tidak dibatalkan. Pembaruan otomatis tiap 60 detik |
| Hubungan | Membaca dari A07, A08, A09, A15 |

### A02. Menu Management

| Aspek | Spesifikasi |
| --- | --- |
| Fungsi | Mengelola data master produk makanan |
| Subfitur | Daftar menu (cari, filter kategori dan status); tambah; edit; detail; upload foto (maks 5, format JPG/PNG/WebP, maks 2 MB per foto, otomatis dikompres dan dipotong rasio 4:3); harga normal; deskripsi; kategori; bahan dan alergen; tingkat pedas; porsi; minimal pesan; status (Aktif, Nonaktif, Draf); stok awal; hapus |
| Hak akses | Admin dan Owner: penuh. Pengubahan harga tercatat di log |
| Input | Nama (wajib, unik), kategori (wajib), harga (angka bulat lebih dari 0, wajib), deskripsi, foto utama (wajib untuk status Aktif), status |
| Output | Produk tampil di katalog sesuai status. Riwayat perubahan harga tersimpan |
| Proses bisnis | Hapus bersifat *soft delete* bila produk pernah dipesan; produk dinonaktifkan dan hilang dari katalog tetapi tetap muncul di riwayat pesanan. Produk di keranjang yang dinonaktifkan ditandai tidak tersedia. Perubahan harga tidak memengaruhi pesanan yang sudah dibuat (snapshot) |
| Hubungan | Sumber untuk A03, A04, A05, A09, A10; dikelompokkan oleh A06 |

### A03. Today's Menu (Menu Harian)

| Aspek | Spesifikasi |
| --- | --- |
| Fungsi | Menentukan menu apa yang dijual pada tanggal tertentu, lengkap dengan harga harian dan kuota |
| Subfitur | Kalender menu (tampilan bulan dan minggu); tambah produk ke tanggal; harga harian (opsional, menimpa harga normal); kuota per tanggal; periode jual (jam mulai dan jam tutup pemesanan); status ketersediaan (Tersedia, Habis, Ditutup); salin menu dari hari lain; jadwal berulang (misalnya setiap Senin); tutup menu manual |
| Hak akses | Admin dan Owner: penuh |
| Input | Tanggal, produk, kuota (bilangan bulat tidak negatif), harga harian (opsional), jam buka dan tutup pesan |
| Output | Entri `daily_menus` yang dibaca homepage, katalog, dan validasi keranjang |
| Proses bisnis | Kuota tiap tanggal berdiri sendiri (BR-20). Status berubah otomatis menjadi Habis saat tersedia = 0, dan Ditutup saat melewati jam tutup. Mengubah kuota ke angka di bawah jumlah (terjual + ditahan) ditolak. Mengubah harga harian tidak memengaruhi pesanan yang sudah dibuat |
| Hubungan | Bergantung pada A02; menggerakkan A09 (kuota harian) dan A07 |

**Contoh.** Setiap Jumat, Ibu pemilik usaha mengisi menu untuk Sabtu: Nasi Ayam Bakar Madu kuota 20, Soto Betawi kuota 10 dengan harga harian Rp30.000, Pempek kuota 15. Pesanan Sabtu dapat dibuat sejak Jumat, dan pemesanan Sabtu ditutup pukul 09.00 Sabtu.

### A04. New Arrivals

| Aspek | Spesifikasi |
| --- | --- |
| Fungsi | Menandai menu baru dan mengatur masa tampil label Baru |
| Subfitur | Tandai produk sebagai Baru; tanggal mulai dan akhir label; urutan tampil di section Menu Terbaru; label otomatis (produk yang dibuat dalam N hari terakhir, usulan 14 hari) |
| Hak akses | Admin dan Owner |
| Input | Produk, periode label, urutan |
| Output | Label Baru di kartu produk dan section Menu Terbaru di homepage |
| Proses bisnis | Label otomatis kedaluwarsa saat periode berakhir. Produk Nonaktif tidak tampil walau berlabel Baru |
| Hubungan | Membaca A02; dipakai Customer Homepage dan A14 |

### A05. Best Seller

| Aspek | Spesifikasi |
| --- | --- |
| Fungsi | Menentukan produk terlaris untuk ditampilkan sebagai Best Seller |
| Subfitur | Mode otomatis (berdasarkan jumlah porsi terjual dalam periode, usulan 30 hari, dari pesanan berhasil dibayar dan tidak dibatalkan); mode manual (admin menyematkan produk); gabungan (manual didahulukan, sisanya otomatis); jumlah slot Best Seller (usulan 6); kecualikan produk tertentu |
| Hak akses | Admin dan Owner |
| Input | Mode, periode hitung, daftar sematan, daftar pengecualian |
| Output | Daftar Best Seller dan label di kartu produk |
| Proses bisnis | Penghitungan otomatis dijalankan terjadwal (harian) agar homepage tidak berat. Pesanan dibatalkan atau direfund tidak dihitung. Penjualan dari marketplace tidak dihitung kecuali sudah diimpor (Phase 3) |
| Hubungan | Membaca A07 dan A15; dipakai Homepage |

### A06. Category Management

| Aspek | Spesifikasi |
| --- | --- |
| Fungsi | Mengelola kategori produk |
| Subfitur | Tambah, edit, hapus; ikon atau gambar kategori; urutan tampil (seret dan lepas); status Aktif atau Nonaktif; slug otomatis untuk URL |
| Hak akses | Admin dan Owner |
| Input | Nama (unik), ikon, urutan, status |
| Output | Navigasi kategori di homepage dan katalog |
| Proses bisnis | Kategori yang masih berisi produk tidak dapat dihapus; admin diminta memindahkan produk terlebih dahulu atau menonaktifkan kategori. Menonaktifkan kategori menyembunyikan produknya dari navigasi tetapi tidak menghapusnya |
| Hubungan | Mengelompokkan A02 |

### A07. Order Management

| Aspek | Spesifikasi |
| --- | --- |
| Fungsi | Memantau dan memproses pesanan dari masuk sampai selesai |
| Subfitur | Daftar pesanan (filter: status, tanggal layanan, jenis layanan, metode bayar, cari nomor atau nama); tab cepat (Perlu Konfirmasi, Dimasak, Siap, Dikirim); detail pesanan (customer, alamat, item beserta catatan, jadwal, rincian harga, pembayaran, riwayat status); ubah status; cetak label dapur dan surat jalan; batalkan pesanan dengan alasan; catatan internal; tampilan Produksi (rekap total porsi per menu untuk satu tanggal, membantu dapur) |
| Hak akses | Admin dan Owner: lihat dan ubah status. Tidak ada hapus pesanan |
| Input | Aksi ubah status, alasan batal, catatan internal, info kurir |
| Output | Perubahan status yang tampil di tracking customer; notifikasi; entri riwayat status |
| Proses bisnis | Status hanya berubah melalui transisi sah (BAB VII bagian 7.9). Pesanan baru yang sudah dibayar muncul di tab Perlu Konfirmasi dan dikonfirmasi admin (usulan target 15 menit). Delivery menuju DIKIRIM lalu SELESAI; Pickup menuju SIAP\_DIAMBIL lalu SELESAI. Pembatalan setelah pembayaran memicu alur refund atau keputusan stok (BR-11) |
| Hubungan | Membaca A03, A08, A09, A11, A12; menghasilkan data untuk A15 dan A13 |

### A08. Payment Management

| Aspek | Spesifikasi |
| --- | --- |
| Fungsi | Memantau seluruh transaksi pembayaran dan menangani pengecualian |
| Subfitur | Daftar transaksi (metode, nominal, status, waktu, nomor pesanan, ID PG); detail dengan riwayat event webhook; filter dan ekspor; antrean pengecualian (MISMATCH, REFUND\_REQUIRED, pending lama); proses refund (manual atau via PG bila didukung); cek ulang status ke PG; halaman Rekonsiliasi harian; pengaturan metode aktif (khusus Owner) |
| Hak akses | Admin: lihat dan cek ulang. Owner: lihat, rekonsiliasi, setujui refund, ubah pengaturan |
| Input | Aksi refund (nominal, alasan), penandaan hasil rekonsiliasi |
| Output | Status pembayaran terkini, jejak audit, laporan rekonsiliasi |
| Proses bisnis | Admin tidak dapat menandai pembayaran Berhasil secara manual tanpa bukti dan persetujuan Owner. Koreksi manual wajib beralasan, tercatat, dan hanya untuk kasus pengecualian |
| Hubungan | Terhubung ke A07 (status pesanan) dan A09 (stok saat gagal atau kedaluwarsa) |

### A09. Inventory Management

| Aspek | Spesifikasi |
| --- | --- |
| Fungsi | Mengelola stok produk dan kuota harian secara konsisten |
| Subfitur | Tampilan stok per produk dan per tanggal (kuota, terjual, ditahan, tersedia); stok harian (disetel lewat A03); penyesuaian stok manual dengan alasan (misalnya produksi tambahan, rusak); status stok habis; ambang stok minimum per produk dan notifikasi; riwayat pergerakan stok (RESERVE, COMMIT, RELEASE, RETURN, ADJUST) |
| Hak akses | Admin dan Owner: lihat dan penyesuaian. Seluruh penyesuaian tercatat |
| Input | Produk, tanggal, jumlah penyesuaian, alasan |
| Output | Angka ketersediaan yang dipakai Customer Website, peringatan stok minimum |
| Proses bisnis | Stok tidak boleh negatif (BR-02). Ada dua jenis produk: **stok terhitung** (misalnya minuman kemasan, stok berkelanjutan) dan **kuota harian** (masakan yang dimasak per hari). Jenis ditetapkan di A02. Notifikasi stok minimum muncul di dashboard dan, bila diaktifkan, dikirim ke WhatsApp atau email admin |
| Hubungan | Dipengaruhi A03, A07, A08; dibaca Customer Website |

### A10. Promotion Management

| Aspek | Spesifikasi |
| --- | --- |
| Fungsi | Mengatur diskon, voucher, kode promo, dan gratis ongkir |
| Subfitur | Diskon produk (persen atau nominal, periode, produk atau kategori); voucher (kode, jenis, minimal belanja, batas maksimal diskon, kuota total, batas per customer, periode, layanan berlaku, dapat digabung atau tidak); kode promo untuk kampanye; gratis ongkir (penuh atau subsidi hingga nominal); status Aktif, Terjadwal, Berakhir; laporan pemakaian voucher |
| Hak akses | Admin dan Owner: penuh |
| Input | Parameter promosi sesuai jenis |
| Output | Harga coret di katalog, kolom voucher di checkout, data pemakaian |
| Proses bisnis | Aturan perhitungan mengikuti BAB V bagian 5.4. Promosi berakhir otomatis. Kode voucher unik dan tidak peka huruf besar kecil. Kuota voucher ditahan saat pesanan dibuat dan dilepas saat batal |
| Hubungan | Memengaruhi A07, A15; membaca A02 dan A06 |

### A11. Customer Management

| Aspek | Spesifikasi |
| --- | --- |
| Fungsi | Melihat dan mengelola data pelanggan |
| Subfitur | Daftar customer (cari nama, nomor, email); profil (kontak, alamat, tanggal daftar); riwayat transaksi dan total belanja; frekuensi pesan; tombol hubungi via WhatsApp; blokir atau aktifkan akun (untuk penyalahgunaan); ekspor (Owner) |
| Hak akses | Admin: lihat dan ubah terbatas (catatan, status). Owner: ditambah ekspor dan hapus/anonimkan data |
| Input | Catatan internal, status akun |
| Output | Profil pelanggan dan riwayat |
| Proses bisnis | Data pribadi hanya diakses sesuai kebutuhan kerja dan setiap ekspor dicatat. Permintaan hapus akun dari customer diproses dengan mengganti data pribadi menjadi anonim, sementara angka transaksi dipertahankan untuk pembukuan |
| Hubungan | Terhubung ke A07, A13 |

### A12. Delivery Management

| Aspek | Spesifikasi |
| --- | --- |
| Fungsi | Mengatur layanan pengiriman dan pickup serta memantau pengantaran |
| Subfitur | Wilayah layanan (daftar kecamatan atau zona); biaya per zona; minimal belanja per zona (opsional); gratis ongkir otomatis di atas nominal tertentu (opsional); jadwal slot dan kapasitas per slot; hari libur; pengaturan pickup (alamat, jam, instruksi); penugasan kurir internal (nama dan nomor); status pengiriman; daftar pengantaran harian berurutan per slot |
| Hak akses | Admin: kelola jadwal dan penugasan. Owner: ditambah ubah tarif dan wilayah |
| Input | Zona dan tarif, slot, kapasitas, libur, kurir |
| Output | Ongkir pada checkout, slot yang tersedia, daftar antar harian |
| Proses bisnis | Wilayah di luar area layanan tidak dapat checkout delivery. Perubahan tarif hanya berlaku untuk pesanan baru. Kapasitas slot dikurangi saat pesanan dibuat dan dikembalikan saat batal. Pengiriman memakai kurir internal pada MVP; integrasi kurir pihak ketiga tidak diasumsikan **\[VERIFIKASI PIHAK KETIGA\]** |
| Hubungan | Mempengaruhi checkout; terhubung ke A07 |

### A13. Review Management

| Aspek | Spesifikasi |
| --- | --- |
| Fungsi | Mengelola ulasan dan rating pelanggan |
| Subfitur | Daftar ulasan (filter rating, produk, status); sembunyikan atau tampilkan; balas ulasan sebagai usaha; tandai ulasan terpilih untuk testimoni homepage; rata-rata rating per produk |
| Hak akses | Admin dan Owner |
| Input | Aksi moderasi, balasan |
| Output | Ulasan di detail produk dan testimoni di homepage |
| Proses bisnis | Ulasan tidak dihapus oleh admin, hanya disembunyikan dengan alasan, kecuali ulasan melanggar kebijakan (Owner dapat menghapus). Rata-rata rating dihitung ulang saat ulasan berubah status |
| Hubungan | Berasal dari A07 (pesanan selesai); tampil di Homepage dan A14 |

### A14. Content Management

| Aspek | Spesifikasi |
| --- | --- |
| Fungsi | Mengatur isi halaman publik tanpa perubahan kode |
| Subfitur | Banner homepage (gambar, judul, tautan, jadwal tayang, urutan); teks hero; section homepage (aktif atau sembunyi dan urutan); informasi usaha (cerita, foto); kontak (WhatsApp, email, alamat, sosial media); jam operasional per hari; halaman statis (kebijakan privasi, pembatalan, syarat); pengumuman bar |
| Hak akses | Admin dan Owner |
| Input | Teks, gambar (dikompres otomatis), tautan, jadwal |
| Output | Konten di Customer Website |
| Proses bisnis | Banner terjadwal tayang dan berakhir otomatis. Teks kebijakan memiliki versi dan tanggal berlaku. Jam operasional di sini adalah sumber yang sama dengan validasi jadwal checkout (satu sumber kebenaran, lihat A12 dan A16) |
| Hubungan | Mengatur tampilan section dari A03, A04, A05, A13 |

### A15. Sales Analytics

| Aspek | Spesifikasi |
| --- | --- |
| Fungsi | Menyajikan laporan penjualan untuk keputusan usaha |
| Subfitur | Laporan penjualan (harian, mingguan, bulanan); pendapatan kotor dan setelah diskon; jumlah pesanan dan nilai rata-rata pesanan; produk terlaris dan kurang laku; penjualan per kategori; per metode bayar; delivery vs pickup; pemakaian voucher; jam dan hari ramai; pelanggan baru vs berulang; klik pengalihan marketplace; ekspor CSV dan PDF |
| Hak akses | Admin: laporan operasional. Owner: seluruh laporan termasuk pendapatan dan perbandingan periode |
| Input | Rentang tanggal, filter |
| Output | Grafik, tabel, berkas ekspor |
| Proses bisnis | Hanya pesanan berhasil dibayar dan tidak dibatalkan yang dihitung sebagai penjualan. Refund mengurangi pendapatan pada periode refund atau dicatat sebagai baris tersendiri (konsisten satu pilihan, usulan: baris tersendiri). Angka mengacu pada snapshot harga, bukan harga produk saat ini |
| Hubungan | Membaca A07, A08, A10, A11 |

### A16. Settings

| Aspek | Spesifikasi |
| --- | --- |
| Fungsi | Pengaturan umum dan konfigurasi sistem |
| Subfitur | Informasi usaha (nama, logo, alamat); akun admin (tambah, nonaktifkan, atur peran); keamanan (2FA Owner, kebijakan password); pengaturan pesanan (batas bayar, lead time, pre-order maksimal, batas item per pesanan, kebijakan pembatalan); pengaturan pembayaran (metode aktif, kredensial PG, URL webhook); tautan ShopeeFood dan GoFood; notifikasi (templat pesan, saluran); log aktivitas; backup dan pemulihan (informasi status) |
| Hak akses | Owner: penuh. Admin: hanya lihat sebagian |
| Input | Nilai konfigurasi |
| Output | Perilaku sistem sesuai konfigurasi |
| Proses bisnis | Kredensial PG disimpan terenkripsi dan tidak ditampilkan penuh setelah disimpan. Perubahan pengaturan penting meminta konfirmasi ulang password dan dicatat di log aktivitas. Pengaturan baru berlaku untuk pesanan baru |
| Hubungan | Mengatur perilaku A07, A08, A12, A14 dan seluruh alur checkout |

### 6.17 Peta Hubungan Antarmodul

| Modul asal | Mempengaruhi | Bentuk hubungan |
| --- | --- | --- |
| A02 Menu | A03, A04, A05, A09, A10 | Data produk dasar |
| A03 Today's Menu | A09, katalog, keranjang | Kuota dan harga harian |
| A07 Order | A09, A15, A05, A13 | Pergerakan stok, penjualan, ulasan |
| A08 Payment | A07, A09 | Status bayar menentukan status pesanan dan komit atau lepas stok |
| A10 Promotion | Keranjang, A15 | Diskon dan voucher |
| A12 Delivery | Checkout, A07 | Ongkir, slot, penugasan |
| A14 Content | Homepage | Banner, teks, jam operasional |
| A16 Settings | Seluruh modul | Konfigurasi global |

### 6.18 Notifikasi Admin

| Peristiwa | Notifikasi | Penerima |
| --- | --- | --- |
| Pesanan baru berhasil dibayar | Dashboard (bunyi dan badge), WhatsApp/email opsional | Admin |
| Pesanan belum dikonfirmasi lebih dari 15 menit | Peringatan merah di dashboard | Admin, Owner |
| Pembayaran MISMATCH atau REFUND\_REQUIRED | Dashboard | Admin, Owner |
| Stok mencapai ambang minimum atau habis | Dashboard | Admin |
| Ulasan rating 1 atau 2 | Dashboard | Admin, Owner |
| Hasil rekonsiliasi memiliki selisih | Dashboard dan email | Owner |

---

## BAB VII: ALUR PROSES BISNIS DAN WORKFLOW

Semua diagram memakai Mermaid sehingga dapat disalin ke dokumentasi teknis (Markdown, wiki, atau alat diagram). Setiap diagram memuat titik keputusan, percabangan, serta jalur berhasil dan gagal. Istilah status mengikuti state machine pada bagian 7.9.

### 7.1 Customer Journey

Gambaran perjalanan customer dari membuka website sampai memberi ulasan, termasuk jalur alternatif lewat marketplace.

```mermaid
flowchart TD
    A["Buka website"] --> B["Lihat Homepage"]
    B --> C{"Pilih jalur pemesanan"}
    C -->|Website| D["Buka Katalog atau Menu Hari Ini"]
    C -->|ShopeeFood atau GoFood| N["Dialihkan ke halaman toko di platform"]
    N --> T["Transaksi dan pengiriman di platform terkait"]
    D --> F["Lihat Detail Makanan"]
    F --> G{"Stok tersedia?"}
    G -->|Tidak| D
    G -->|Ya| H["Tambah ke Keranjang"]
    H --> I{"Lanjut belanja?"}
    I -->|Ya| D
    I -->|Tidak| J["Buka Keranjang"]
    J --> K["Checkout"]
    K --> M["Pilih QRIS, Virtual Account, atau ShopeePay"]
    M --> O{"Hasil pembayaran"}
    O -->|Berhasil| P["Pantau status pesanan"]
    O -->|Gagal atau kedaluwarsa| Q["Coba lagi atau ganti metode"]
    Q --> M
    P --> R["Pesanan selesai"]
    R --> S["Beri ulasan dan rating"]
```

### 7.2 Homepage sampai Pemilihan Produk

```mermaid
flowchart TD
    A["Homepage dimuat"] --> B["Ambil menu hari ini, menu baru, best seller"]
    B --> C{"Menu hari ini ada?"}
    C -->|Ya| D["Tampilkan kartu dengan sisa kuota"]
    C -->|Tidak| E["Tampilkan pesan ramah dan menu pre-order"]
    D --> F{"Aksi pengguna"}
    E --> F
    F -->|Klik kartu| G["Halaman detail makanan"]
    F -->|Klik kategori| H["Katalog terfilter"]
    F -->|Tombol tambah cepat| I{"Stok cukup?"}
    I -->|Ya| J["Masuk keranjang"]
    I -->|Tidak| K["Tampilkan pesan stok habis"]
    H --> G
    G --> L["Pilih tanggal, jumlah, catatan"]
    L --> M{"Validasi stok dan tanggal"}
    M -->|Lolos| J
    M -->|Gagal| N["Sesuaikan jumlah atau tanggal"]
    N --> L
```

### 7.3 Shopping Cart sampai Checkout

```mermaid
flowchart TD
    A["Buka keranjang"] --> B["Validasi ulang stok dan harga"]
    B --> C{"Ada baris bermasalah?"}
    C -->|Ya| D["Tandai baris dan minta penyesuaian"]
    D --> B
    C -->|Tidak| E["Hitung subtotal"]
    E --> F{"Pakai voucher?"}
    F -->|Ya| G{"Voucher valid?"}
    G -->|Ya| H["Terapkan diskon"]
    G -->|Tidak| I["Tampilkan alasan ditolak"]
    I --> F
    F -->|Tidak| J["Lanjut"]
    H --> J
    J --> K{"Tanggal layanan berbeda?"}
    K -->|Ya| L["Pisahkan checkout per tanggal"]
    K -->|Tidak| M["Buka halaman checkout"]
    L --> M
    M --> N{"Sudah login?"}
    N -->|Ya| O["Isi data otomatis"]
    N -->|Guest| P["Isi nama dan nomor WhatsApp"]
    O --> Q{"Delivery atau Pickup"}
    P --> Q
    Q -->|Delivery| S["Isi alamat, cek area, hitung ongkir"]
    Q -->|Pickup| T["Ongkir Rp0"]
    S --> U{"Area terlayani?"}
    U -->|Tidak| V["Tolak delivery dan sarankan Pickup"]
    V --> Q
    U -->|Ya| W["Pilih tanggal dan slot"]
    T --> W
    W --> X{"Slot valid dan masih tersedia?"}
    X -->|Tidak| Y["Tampilkan slot alternatif"]
    Y --> W
    X -->|Ya| Z["Ringkasan transaksi"]
```

### 7.4 Checkout sampai Payment Gateway

```mermaid
flowchart TD
    A["Customer pilih metode bayar"] --> B["Klik Buat Pesanan dan Bayar"]
    B --> C{"Idempotency key sudah ada?"}
    C -->|Ya| D["Tampilkan halaman bayar pesanan yang sama"]
    C -->|Tidak| E["Validasi ulang dan kunci stok"]
    E --> F{"Stok, voucher, jadwal lolos?"}
    F -->|Tidak| G["Pesanan tidak dibuat, tampilkan masalah"]
    F -->|Ya| H["Buat pesanan Menunggu Pembayaran dan tahan stok"]
    H --> I["Minta pembayaran ke Payment Gateway"]
    I --> J{"PG merespons?"}
    J -->|Tidak| K["Tampilkan tombol Coba Lagi"]
    K --> I
    J -->|Ya| L{"Metode"}
    L -->|QRIS| M["Tampilkan kode QR dan hitung mundur"]
    L -->|Virtual Account| N["Tampilkan nomor VA dan hitung mundur"]
    L -->|ShopeePay| O["Alihkan ke ShopeePay"]
    M --> P["Menunggu webhook"]
    N --> P
    O --> P
```

### 7.5 Pembayaran Berhasil dan Gagal

```mermaid
flowchart TD
    A["Webhook diterima"] --> B{"Signature valid?"}
    B -->|Tidak| C["Tolak dan catat peringatan keamanan"]
    B -->|Ya| D{"Event sudah pernah diproses?"}
    D -->|Ya| E["Balas 200 dan abaikan"]
    D -->|Tidak| F{"Hasil pembayaran"}
    F -->|Berhasil| G{"Nominal dan pesanan cocok?"}
    G -->|Tidak| H["Tandai MISMATCH dan beri tahu admin"]
    G -->|Ya| I{"Pesanan masih menunggu?"}
    I -->|Ya| J["Pembayaran Berhasil, stok di-COMMIT, voucher terpakai"]
    I -->|Sudah kedaluwarsa| K{"Stok masih tersedia?"}
    K -->|Ya| J
    K -->|Tidak| L["REFUND_REQUIRED dan admin menghubungi customer"]
    J --> M["Notifikasi ke customer dan admin"]
    F -->|Gagal| N["Pembayaran Gagal, pesanan tetap menunggu sampai batas waktu"]
    F -->|Kedaluwarsa| O["Pesanan Kedaluwarsa, stok dan voucher dilepas"]
    N --> P{"Customer mencoba lagi sebelum batas?"}
    P -->|Ya| Q["Buat pembayaran baru untuk pesanan yang sama"]
    P -->|Tidak| O
```

### 7.6 Order Processing oleh Admin

```mermaid
flowchart TD
    A["Pesanan berstatus Pembayaran Berhasil"] --> B["Admin menerima notifikasi"]
    B --> C{"Pesanan layak diproses?"}
    C -->|Tidak| D["Batalkan dengan alasan dan proses refund"]
    C -->|Ya| E["Konfirmasi pesanan, status Dikonfirmasi"]
    E --> G["Mulai memasak, status Diproses"]
    G --> H{"Jenis layanan"}
    H -->|Delivery| I["Tugaskan kurir, status Dikirim"]
    H -->|Pickup| J["Status Siap Diambil dan kabari customer"]
    I --> K{"Terkirim?"}
    K -->|Ya| L["Status Selesai"]
    K -->|Gagal antar| M["Hubungi customer, jadwal ulang atau batal sesuai kebijakan"]
    J --> N{"Diambil customer?"}
    N -->|Ya| L
    N -->|Tidak sampai batas waktu| O["Tandai tidak diambil dan ikuti kebijakan"]
    L --> P["Aktifkan form ulasan"]
```

### 7.7 Pengelolaan Menu Hari Ini

```mermaid
flowchart TD
    A["Admin buka Today's Menu"] --> B["Pilih tanggal di kalender"]
    B --> C{"Salin dari hari lain?"}
    C -->|Ya| D["Pilih tanggal sumber"]
    C -->|Tidak| E["Tambah produk satu per satu"]
    D --> F["Tinjau daftar"]
    E --> F
    F --> G["Atur kuota, harga harian, jam buka dan tutup"]
    G --> H{"Validasi"}
    H -->|Tidak valid| I["Tampilkan pesan kesalahan"]
    I --> G
    H -->|Valid| J["Simpan"]
    J --> K{"Tanggal hari ini atau mendatang?"}
    K -->|Tanggal lampau| M["Hanya arsip, tidak dapat diubah"]
    K -->|Ya| L["Menu tampil di Customer Website sesuai jam buka"]
    L --> N{"Kuota habis atau jam tutup tercapai?"}
    N -->|Ya| O["Status otomatis Habis atau Ditutup"]
    N -->|Tidak| P["Tetap Tersedia"]
```

### 7.8 Pengelolaan Menu Terbaru

```mermaid
flowchart TD
    A["Admin membuat menu di Menu Management"] --> B{"Status Aktif?"}
    B -->|Tidak| C["Simpan sebagai Draf, tidak tampil"]
    B -->|Ya| D{"Ditandai Baru secara manual?"}
    D -->|Ya| E["Tetapkan periode label dan urutan"]
    D -->|Tidak| F{"Aturan label otomatis aktif?"}
    F -->|Ya| G["Label Baru selama N hari sejak dibuat"]
    F -->|Tidak| H["Tanpa label"]
    E --> I["Tampil di Menu Terbaru dan pada kartu produk"]
    G --> I
    I --> J{"Periode berakhir atau produk nonaktif?"}
    J -->|Ya| K["Label dihapus otomatis"]
    J -->|Tidak| I
```

### 7.9 State Machine Status Pesanan

Diagram ini adalah acuan tunggal status pesanan. Backend menolak perpindahan status di luar transisi berikut.

```mermaid
stateDiagram-v2
    [*] --> MENUNGGU_PEMBAYARAN
    MENUNGGU_PEMBAYARAN --> PEMBAYARAN_BERHASIL: webhook berhasil
    MENUNGGU_PEMBAYARAN --> KEDALUWARSA: batas waktu lewat
    MENUNGGU_PEMBAYARAN --> DIBATALKAN: batal sebelum bayar
    KEDALUWARSA --> PEMBAYARAN_BERHASIL: bayar terlambat dan stok tersedia
    PEMBAYARAN_BERHASIL --> DIKONFIRMASI: admin konfirmasi
    PEMBAYARAN_BERHASIL --> DIBATALKAN: admin batal dan refund
    DIKONFIRMASI --> DIPROSES: mulai memasak
    DIKONFIRMASI --> DIBATALKAN: batal sebelum masak
    DIPROSES --> DIKIRIM: layanan delivery
    DIPROSES --> SIAP_DIAMBIL: layanan pickup
    DIPROSES --> DIBATALKAN: kasus khusus dengan persetujuan Owner
    DIKIRIM --> SELESAI: diterima
    DIKIRIM --> DIBATALKAN: gagal antar
    SIAP_DIAMBIL --> SELESAI: diambil
    SIAP_DIAMBIL --> DIBATALKAN: tidak diambil
    SELESAI --> [*]
    DIBATALKAN --> [*]
    KEDALUWARSA --> [*]
```

| Status | Siapa yang memicu | Dampak stok | Dampak pembayaran |
| --- | --- | --- | --- |
| MENUNGGU\_PEMBAYARAN | Sistem saat pesanan dibuat | RESERVE | PENDING |
| PEMBAYARAN\_BERHASIL | Webhook terverifikasi | COMMIT | BERHASIL |
| KEDALUWARSA | Scheduler | RELEASE | KEDALUWARSA |
| DIKONFIRMASI | Admin | Tidak berubah | Tidak berubah |
| DIPROSES | Admin | Tidak berubah | Tidak berubah |
| DIKIRIM atau SIAP\_DIAMBIL | Admin | Tidak berubah | Tidak berubah |
| SELESAI | Admin (atau otomatis setelah batas waktu tertentu) | Tidak berubah | Tidak berubah |
| DIBATALKAN (sebelum bayar) | Customer, admin, atau sistem | RELEASE | DIBATALKAN |
| DIBATALKAN (setelah bayar) | Admin atau Owner | RETURN atau tanpa pengembalian sesuai BR-11 | REFUNDED atau REFUND\_REQUIRED |

### 7.10 Pengelolaan Stok

```mermaid
flowchart TD
    A["Admin atur kuota atau stok"] --> B["Tersedia = kuota - terjual - ditahan"]
    B --> C["Customer membuat pesanan"]
    C --> D["RESERVE: ditahan bertambah"]
    D --> E{"Hasil pembayaran"}
    E -->|Berhasil| F["COMMIT: ditahan berkurang, terjual bertambah"]
    E -->|Gagal, batal, atau kedaluwarsa| G["RELEASE: ditahan berkurang"]
    F --> H{"Dibatalkan setelah bayar?"}
    H -->|Tidak| I["Stok tetap tercatat terjual"]
    H -->|Ya| J{"Makanan sudah dimasak?"}
    J -->|Belum| K["RETURN: terjual berkurang, stok kembali"]
    J -->|Sudah| L["Stok tidak dikembalikan dan dicatat sebagai produksi terbuang"]
    G --> M{"Tersedia lebih dari 0?"}
    K --> M
    M -->|Ya| N["Status Tersedia"]
    M -->|Tidak| O["Status Habis"]
    B --> P{"Tersedia di bawah ambang minimum?"}
    P -->|Ya| Q["Notifikasi stok minimum ke admin"]
```

### 7.11 Pengelolaan Pesanan Delivery dan Pickup

```mermaid
flowchart TD
    A["Pesanan Dikonfirmasi"] --> B{"Jenis layanan"}
    B -->|Delivery| C["Masuk daftar antar sesuai slot"]
    C --> D["Tugaskan kurir"]
    D --> E["Dapur selesai dan pesanan diserahkan ke kurir"]
    E --> F["Status Dikirim"]
    F --> G{"Pesanan diterima?"}
    G -->|Ya| H["Status Selesai"]
    G -->|Customer tidak di lokasi| I["Hubungi customer dan tunggu atau jadwal ulang"]
    I --> J{"Berhasil dihubungi?"}
    J -->|Ya| F
    J -->|Tidak| K["Tandai gagal antar dan ikuti kebijakan"]
    B -->|Pickup| L["Masuk daftar ambil sesuai slot"]
    L --> M["Dapur selesai, status Siap Diambil"]
    M --> N["Kirim notifikasi ke customer"]
    N --> O{"Diambil dalam batas waktu?"}
    O -->|Ya| P["Verifikasi nomor pesanan, status Selesai"]
    O -->|Tidak| Q["Hubungi customer dan tandai tidak diambil sesuai kebijakan"]
```

---

## BAB VIII: USE CASE DIAGRAM DAN ACTIVITY DIAGRAM

### 8.1 Use Case Diagram

Mermaid tidak memiliki notasi use case UML bawaan, sehingga diagram digambar dengan flowchart: lingkaran adalah aktor, kotak adalah use case, dan garis putus-putus menyatakan hubungan khusus.

```mermaid
flowchart LR
    CUS(("Customer"))
    ADM(("Admin"))
    OWN(("Owner"))
    PG(("Payment Gateway"))
    subgraph CW["Customer Website"]
        U1["Lihat menu dan katalog"]
        U2["Kelola keranjang"]
        U3["Checkout"]
        U4["Bayar pesanan"]
        U5["Lacak pesanan"]
        U6["Kelola akun dan alamat"]
        U7["Beri ulasan"]
        U8["Buka tautan marketplace"]
    end
    subgraph AD["Admin Dashboard"]
        A1["Kelola menu, kategori, menu harian"]
        A2["Proses pesanan dan ubah status"]
        A3["Kelola stok dan kuota"]
        A4["Kelola promosi dan voucher"]
        A5["Kelola pengiriman dan pickup"]
        A6["Moderasi ulasan"]
        A7["Kelola konten website"]
        A8["Pantau pembayaran"]
        A9["Lihat laporan operasional"]
    end
    subgraph OW["Fungsi khusus Owner"]
        O1["Laporan keuangan lengkap"]
        O2["Rekonsiliasi dan setujui refund"]
        O3["Pengaturan sistem dan pembayaran"]
        O4["Kelola akun admin"]
    end
    CUS --> U1
    CUS --> U2
    CUS --> U3
    CUS --> U4
    CUS --> U5
    CUS --> U6
    CUS --> U7
    CUS --> U8
    ADM --> A1
    ADM --> A2
    ADM --> A3
    ADM --> A4
    ADM --> A5
    ADM --> A6
    ADM --> A7
    ADM --> A8
    ADM --> A9
    OWN -.->|mewarisi seluruh hak Admin| ADM
    OWN --> O1
    OWN --> O2
    OWN --> O3
    OWN --> O4
    U4 -.->|memakai| PG
    PG -.->|webhook status bayar| A8
    U3 -.->|mencakup| U4
```

### 8.2 Daftar Use Case

| Kode | Use case | Aktor | Prasyarat | Hasil utama |
| --- | --- | --- | --- | --- |
| UC-01 | Menjelajahi menu dan katalog | Guest, Customer | Tidak ada | Customer menemukan produk |
| UC-02 | Mengelola keranjang | Guest, Customer | Produk tersedia | Keranjang berisi item valid |
| UC-03 | Checkout dan membuat pesanan | Guest, Customer | Keranjang valid | Pesanan Menunggu Pembayaran, stok ditahan |
| UC-04 | Membayar pesanan | Guest, Customer, PG | Pesanan menunggu pembayaran | Pembayaran Berhasil atau Gagal atau Kedaluwarsa |
| UC-05 | Melacak pesanan | Guest, Customer | Memiliki nomor pesanan | Status terkini terlihat |
| UC-06 | Mengelola akun dan alamat | Customer | Sudah login | Data profil terbarui |
| UC-07 | Memberi ulasan | Customer | Pesanan SELESAI | Ulasan tersimpan |
| UC-08 | Membuka tautan marketplace | Guest, Customer | Tautan aktif di Settings | Customer dialihkan, klik tercatat |
| UC-09 | Mengelola menu dan kategori | Admin, Owner | Login admin | Katalog terbarui |
| UC-10 | Mengatur menu harian | Admin, Owner | Produk sudah ada | Menu tanggal tertentu terbit |
| UC-11 | Memproses pesanan | Admin, Owner | Pesanan dibayar | Status pesanan maju sampai selesai |
| UC-12 | Mengelola stok dan kuota | Admin, Owner | Login admin | Ketersediaan akurat |
| UC-13 | Mengelola promosi | Admin, Owner | Login admin | Voucher dan diskon aktif |
| UC-14 | Mengelola pengiriman dan pickup | Admin, Owner | Login admin | Zona, tarif, slot terbarui |
| UC-15 | Memantau pembayaran | Admin, Owner | Login admin | Transaksi terpantau |
| UC-16 | Rekonsiliasi dan refund | Owner (Admin lihat) | Ada data PG | Selisih ditangani |
| UC-17 | Moderasi ulasan | Admin, Owner | Ada ulasan | Ulasan tampil atau disembunyikan |
| UC-18 | Mengelola konten website | Admin, Owner | Login admin | Konten publik terbarui |
| UC-19 | Melihat laporan | Admin (operasional), Owner (lengkap) | Login admin | Laporan penjualan |
| UC-20 | Mengatur sistem dan akun admin | Owner | Login Owner | Konfigurasi tersimpan |

### 8.3 Spesifikasi Use Case Utama: UC-03 dan UC-04

| Elemen | UC-03 Checkout dan membuat pesanan | UC-04 Membayar pesanan |
| --- | --- | --- |
| Aktor utama | Customer atau Guest | Customer atau Guest |
| Pemicu | Menekan Checkout dari keranjang | Pesanan berhasil dibuat |
| Alur normal | Isi data, pilih layanan, jadwal, voucher, metode bayar, tekan Buat Pesanan, sistem memvalidasi dan membuat pesanan | Tampil instruksi bayar, customer membayar, PG mengirim webhook, status menjadi berhasil, halaman sukses |
| Alur alternatif | Stok berubah, slot penuh, voucher tidak valid: tampilkan penyesuaian tanpa kehilangan isian | Ganti metode sebelum bayar: pembayaran lama dibatalkan, pembayaran baru dibuat |
| Pengecualian | PG tidak merespons: tampil Coba Lagi. Klik ganda: idempotency key mengembalikan pesanan yang sama | Gagal: pesan jelas, boleh coba lagi sampai batas. Kedaluwarsa: pesanan ditutup, stok dilepas |
| Pascakondisi | Pesanan ada, stok ditahan, voucher ditahan | Status pesanan dan pembayaran konsisten dengan tabel 5.13 |

### 8.4 Activity Diagram: Pembatalan dan Refund

Aturan pembatalan mengikuti kebijakan usaha **\[KEPUTUSAN USAHA\]**. Diagram memakai usulan: customer dapat membatalkan sendiri sebelum pesanan Dikonfirmasi, setelah itu harus lewat admin.

```mermaid
flowchart TD
    A["Customer mengajukan pembatalan"] --> B{"Status pesanan"}
    B -->|Menunggu Pembayaran| C["Batalkan langsung, RELEASE stok dan voucher"]
    B -->|Pembayaran Berhasil, belum Dikonfirmasi| D["Batalkan, refund penuh"]
    B -->|Dikonfirmasi atau Diproses| E["Ajukan ke admin untuk ditinjau"]
    B -->|Dikirim atau Siap Diambil| F["Tidak dapat dibatalkan, hubungi admin"]
    E --> G{"Admin menyetujui?"}
    G -->|Tidak| H["Pesanan tetap berjalan, alasan dikirim ke customer"]
    G -->|Ya| I{"Makanan sudah dimasak?"}
    I -->|Belum| J["Refund penuh dan RETURN stok"]
    I -->|Sudah| K["Refund sebagian sesuai kebijakan, stok tidak kembali"]
    D --> L["Proses refund melalui PG atau manual"]
    J --> L
    K --> L
    L --> M{"Nominal di atas batas persetujuan Owner?"}
    M -->|Ya| N["Owner menyetujui"]
    M -->|Tidak| O["Admin memproses"]
    N --> P["Catat refund dan alasan, notifikasi customer"]
    O --> P
```

### 8.5 Activity Diagram: Rekonsiliasi Harian

```mermaid
flowchart TD
    A["Job malam berjalan"] --> B["Ambil transaksi sistem untuk hari kemarin"]
    B --> C["Ambil data transaksi dari PG"]
    C --> D{"Data PG berhasil diambil?"}
    D -->|Tidak| E["Catat kegagalan dan coba ulang, beri tahu Owner jika tetap gagal"]
    D -->|Ya| F["Cocokkan berdasarkan ID transaksi dan nomor pesanan"]
    F --> G{"Ada selisih?"}
    G -->|Tidak| H["Tandai rekonsiliasi selesai"]
    G -->|Ya| I["Kelompokkan jenis selisih"]
    I --> J["Masuk antrean pengecualian di Payment Management"]
    J --> K["Admin atau Owner menelaah"]
    K --> L{"Perlu koreksi?"}
    L -->|Ya| M["Koreksi dengan alasan dan persetujuan Owner"]
    L -->|Tidak| N["Tandai dijelaskan"]
    M --> H
    N --> H
    H --> O["Simpan laporan rekonsiliasi harian"]
```

---

## BAB IX: RANCANGAN DATABASE DAN ERD

Rancangan ini bersifat konseptual dan tidak terikat produk database tertentu. Relasional (misalnya PostgreSQL atau MySQL) direkomendasikan karena transaksi pesanan dan stok membutuhkan konsistensi ACID.

### 9.1 Prinsip Perancangan

1. **Uang disimpan sebagai bilangan bulat Rupiah** (tipe BIGINT), tanpa desimal, untuk menghindari kesalahan pembulatan.
2. **Waktu disimpan dalam UTC** dan ditampilkan dalam WIB di antarmuka.
3. **Snapshot di pesanan.** Nama produk, harga, diskon, alamat, dan voucher disalin ke pesanan saat checkout. Perubahan data master tidak mengubah pesanan lama.
4. **Satu sumber kebenaran untuk stok.** Hitungan kuota, terjual, dan ditahan hanya ada di tabel `inventory`. `daily_menus` hanya menyimpan informasi penerbitan menu (tanggal, harga harian, jam jual, status) dan menunjuk ke `inventory`. Tidak ada angka stok ganda di dua tabel.
5. **Soft delete** untuk data master yang pernah dipakai transaksi (`deleted_at`).
6. **Tabel catatan bersifat append-only**: `stock_movements`, `payment_transactions`, `order_status_history`, `audit_logs`.
7. **Batasan di level database** sebagai pengaman terakhir: unik, tidak negatif, dan kunci asing.

### 9.2 ERD Konseptual

```mermaid
erDiagram
    USERS ||--o| CUSTOMER_PROFILES : memiliki
    USERS ||--o{ ADDRESSES : menyimpan
    USERS ||--o{ CARTS : memiliki
    USERS |o--o{ ORDERS : membuat
    CATEGORIES ||--o{ PRODUCTS : mengelompokkan
    PRODUCTS ||--o{ PRODUCT_IMAGES : memiliki
    PRODUCTS ||--o{ DAILY_MENUS : diterbitkan_pada
    PRODUCTS ||--o{ INVENTORY : dicatat_di
    INVENTORY ||--o| DAILY_MENUS : dipakai_oleh
    INVENTORY ||--o{ STOCK_MOVEMENTS : mencatat
    CARTS ||--o{ CART_ITEMS : berisi
    PRODUCTS ||--o{ CART_ITEMS : dipilih_di
    ORDERS ||--|{ ORDER_ITEMS : berisi
    PRODUCTS ||--o{ ORDER_ITEMS : disalin_dari
    ORDERS ||--o{ PAYMENTS : dibayar_lewat
    PAYMENTS ||--o{ PAYMENT_TRANSACTIONS : mencatat_event
    ORDERS ||--o{ ORDER_STATUS_HISTORY : mencatat
    ORDERS ||--o{ STOCK_MOVEMENTS : memicu
    PROMOTIONS ||--o{ VOUCHERS : menurunkan
    PROMOTIONS ||--o{ PROMOTION_TARGETS : berlaku_untuk
    PRODUCTS ||--o{ PROMOTION_TARGETS : menjadi_target
    VOUCHERS ||--o{ VOUCHER_REDEMPTIONS : dipakai_di
    ORDERS ||--o| VOUCHER_REDEMPTIONS : memakai
    ORDER_ITEMS ||--o| REVIEWS : dinilai_di
    USERS ||--o{ REVIEWS : menulis
    PRODUCTS ||--o{ REVIEWS : diulas
    DELIVERY_ZONES ||--o{ ADDRESSES : mencakup
    DELIVERY_ZONES ||--o{ ORDERS : tarif_dari

    USERS {
        bigint id PK
        string role
        string email
        string phone
        string password_hash
        string status
    }
    CUSTOMER_PROFILES {
        bigint user_id PK
        string full_name
        string phone_wa
        boolean marketing_opt_in
    }
    ADDRESSES {
        bigint id PK
        bigint user_id FK
        bigint zone_id FK
        string label
        string recipient_name
        string address_text
        boolean is_default
    }
    CATEGORIES {
        bigint id PK
        string name
        string slug
        int sort_order
        boolean is_active
    }
    PRODUCTS {
        bigint id PK
        bigint category_id FK
        string name
        bigint base_price
        string stock_type
        string status
        date new_until
        datetime deleted_at
    }
    PRODUCT_IMAGES {
        bigint id PK
        bigint product_id FK
        string url
        int sort_order
        boolean is_primary
    }
    DAILY_MENUS {
        bigint id PK
        bigint product_id FK
        bigint inventory_id FK
        date menu_date
        bigint daily_price
        time open_time
        time close_time
        string status
    }
    INVENTORY {
        bigint id PK
        bigint product_id FK
        date service_date
        int total_qty
        int sold_qty
        int reserved_qty
        int min_stock
    }
    STOCK_MOVEMENTS {
        bigint id PK
        bigint inventory_id FK
        bigint order_id FK
        string type
        int qty
        string reason
        bigint actor_id
    }
    CARTS {
        bigint id PK
        bigint user_id FK
        string session_token
        datetime expires_at
    }
    CART_ITEMS {
        bigint id PK
        bigint cart_id FK
        bigint product_id FK
        date service_date
        int quantity
        string note
    }
    ORDERS {
        bigint id PK
        string order_number
        string idempotency_key
        bigint user_id FK
        string service_type
        date service_date
        string status
        bigint subtotal
        bigint discount_total
        bigint shipping_fee
        bigint total_amount
        datetime expires_at
    }
    ORDER_ITEMS {
        bigint id PK
        bigint order_id FK
        bigint product_id FK
        string product_name_snapshot
        bigint unit_price_snapshot
        int quantity
        bigint line_total
        string note
    }
    ORDER_STATUS_HISTORY {
        bigint id PK
        bigint order_id FK
        string from_status
        string to_status
        bigint actor_id
        datetime created_at
    }
    PAYMENTS {
        bigint id PK
        bigint order_id FK
        string method
        string provider
        string provider_ref
        bigint amount
        string status
        datetime expires_at
        datetime paid_at
    }
    PAYMENT_TRANSACTIONS {
        bigint id PK
        bigint payment_id FK
        string event_type
        string provider_event_id
        string raw_status
        bigint amount
        boolean signature_valid
        string process_result
    }
    PROMOTIONS {
        bigint id PK
        string name
        string type
        string discount_type
        bigint value
        datetime start_at
        datetime end_at
        string status
    }
    PROMOTION_TARGETS {
        bigint id PK
        bigint promotion_id FK
        bigint product_id FK
        bigint category_id FK
    }
    VOUCHERS {
        bigint id PK
        bigint promotion_id FK
        string code
        string type
        bigint max_discount
        bigint min_spend
        int quota_total
        int per_user_limit
        boolean stackable
    }
    VOUCHER_REDEMPTIONS {
        bigint id PK
        bigint voucher_id FK
        bigint order_id FK
        string status
    }
    REVIEWS {
        bigint id PK
        bigint order_item_id FK
        bigint user_id FK
        bigint product_id FK
        int rating
        string comment
        string status
    }
    DELIVERY_ZONES {
        bigint id PK
        string name
        bigint fee
        bigint min_spend
        boolean is_active
    }
    STORE_SETTINGS {
        string key PK
        json value
        bigint updated_by
    }
```

Tabel `STORE_SETTINGS` berdiri sendiri (pasangan kunci dan nilai) sehingga tidak memiliki relasi kunci asing. Tabel pendukung lain yang tidak digambar agar diagram tetap terbaca: `delivery_slots`, `closed_dates`, `product_price_history`, `audit_logs`, `marketplace_click_logs`, `content_banners`, `static_pages`, `notifications`.

### 9.3 Kamus Data Entitas

| Tabel | Fungsi | Atribut penting | PK | FK |
| --- | --- | --- | --- | --- |
| users | Akun untuk customer, admin, owner | role, email, phone, password\_hash, status, last\_login\_at | id | - |
| customer\_profiles | Data tambahan customer | full\_name, phone\_wa, marketing\_opt\_in | user\_id | user\_id ke users |
| addresses | Alamat tersimpan customer | label, recipient\_name, phone, address\_text, landmark, is\_default | id | user\_id, zone\_id |
| categories | Kategori produk | name, slug, sort\_order, is\_active | id | - |
| products | Master produk | name, description, base\_price, stock\_type (QUOTA\_DAILY atau STOCK\_COUNT), min\_order\_qty, spice\_level, allergens, status, new\_until, deleted\_at | id | category\_id |
| product\_images | Foto produk | url, sort\_order, is\_primary | id | product\_id |
| daily\_menus | Penerbitan menu per tanggal | menu\_date, daily\_price (boleh kosong), open\_time, close\_time, status (TERSEDIA, HABIS, DITUTUP) | id | product\_id, inventory\_id |
| inventory | Penghitung stok dan kuota | service\_date (kosong untuk stok berkelanjutan), total\_qty, sold\_qty, reserved\_qty, min\_stock | id | product\_id |
| stock\_movements | Riwayat pergerakan stok | type (RESERVE, COMMIT, RELEASE, RETURN, ADJUST), qty, reason, actor\_id | id | inventory\_id, order\_id (boleh kosong) |
| carts | Keranjang | session\_token, status, expires\_at | id | user\_id (boleh kosong untuk guest) |
| cart\_items | Baris keranjang | service\_date, quantity, note, price\_ref | id | cart\_id, product\_id |
| orders | Pesanan | order\_number, idempotency\_key, service\_type, service\_date, slot\_start, slot\_end, snapshot penerima dan alamat, subtotal, discount\_total, shipping\_fee, shipping\_discount, total\_amount, status, expires\_at, cancel\_reason, paid\_at, completed\_at | id | user\_id (boleh kosong), zone\_id |
| order\_items | Item pesanan (snapshot) | product\_name\_snapshot, base\_price\_snapshot, unit\_price\_snapshot, discount\_per\_unit, quantity, line\_total, note | id | order\_id, product\_id, daily\_menu\_id (boleh kosong) |
| order\_status\_history | Jejak perubahan status | from\_status, to\_status, reason, actor\_type, actor\_id | id | order\_id |
| payments | Satu permintaan pembayaran per pesanan | method, provider, provider\_ref, amount, status, expires\_at, paid\_at, va\_bank, va\_number, qr\_payload | id | order\_id |
| payment\_transactions | Log setiap event dari atau ke PG | event\_type, provider\_event\_id, raw\_status, amount, payload, signature\_valid, process\_result, received\_at | id | payment\_id |
| promotions | Definisi promo atau diskon | name, type, discount\_type, value, start\_at, end\_at, status | id | - |
| promotion\_targets | Penghubung promo dengan produk atau kategori (many-to-many) | - | id | promotion\_id, product\_id atau category\_id |
| vouchers | Kode voucher | code, type, value, max\_discount, min\_spend, quota\_total, used\_count, per\_user\_limit, service\_scope, stackable, valid\_from, valid\_to | id | promotion\_id (boleh kosong) |
| voucher\_redemptions | Pemakaian voucher | status (RESERVED, USED, RELEASED), identifier customer | id | voucher\_id, order\_id |
| reviews | Ulasan | rating (1 sampai 5), comment, status, reply | id | order\_item\_id, user\_id, product\_id |
| delivery\_zones | Wilayah dan tarif (bagian Delivery Settings) | name, area\_codes, fee, min\_spend, is\_active | id | - |
| delivery\_slots | Slot dan kapasitas (bagian Delivery Settings) | day\_of\_week, start\_time, end\_time, capacity | id | - |
| store\_settings | Konfigurasi usaha dan sistem | key, value, updated\_by, updated\_at | key | - |

### 9.4 Relasi dan Kardinalitas

| Relasi | Jenis | Catatan |
| --- | --- | --- |
| users dan customer\_profiles | One-to-one | Hanya untuk user berperan customer |
| users dan addresses | One-to-many | Satu customer banyak alamat, satu di antaranya utama |
| categories dan products | One-to-many | Satu produk punya satu kategori utama (dapat dikembangkan menjadi many-to-many bila diperlukan) |
| products dan product\_images | One-to-many | Maks 5 gambar |
| products dan daily\_menus | One-to-many | Unik pada pasangan (product\_id, menu\_date) |
| daily\_menus dan inventory | One-to-one | Inventory per produk per tanggal |
| products dan inventory | One-to-many | Satu baris per tanggal, atau satu baris berkelanjutan |
| inventory dan stock\_movements | One-to-many | Seluruh perubahan tercatat |
| carts dan cart\_items | One-to-many | Unik pada (cart\_id, product\_id, service\_date, hash catatan) |
| orders dan order\_items | One-to-many | Pesanan minimal satu item |
| orders dan payments | One-to-many | Banyak percobaan pembayaran, hanya satu aktif |
| payments dan payment\_transactions | One-to-many | Seluruh event tercatat |
| promotions dan products | Many-to-many | Melalui promotion\_targets |
| promotions dan vouchers | One-to-many | Voucher dapat diturunkan dari promosi |
| vouchers dan orders | Many-to-many | Melalui voucher\_redemptions, batas satu voucher per pesanan oleh aturan bisnis |
| order\_items dan reviews | One-to-one (opsional) | Satu ulasan per item pesanan |
| delivery\_zones dan addresses atau orders | One-to-many | Pesanan menyimpan salinan nama dan tarif zona |

### 9.5 Menjaga Riwayat Harga Tetap Utuh

Tiga mekanisme dipakai bersama:

1. **Snapshot di `order_items`:** `unit_price_snapshot` (harga efektif yang dibayar), `base_price_snapshot` (harga normal saat itu), dan `discount_per_unit`.
2. **Snapshot di `orders`:** `subtotal`, `discount_total`, `shipping_fee`, `total_amount`, kode voucher, serta salinan nama dan tarif zona.
3. **`product_price_history`:** setiap perubahan `base_price` menambahkan baris (produk, harga lama, harga baru, waktu, pelaku). Berguna untuk audit dan analisis.

Laporan penjualan membaca `order_items`, bukan `products`, sehingga angka masa lalu tidak berubah ketika harga atau nama produk diubah.

### 9.6 Batasan dan Indeks Penting

| Batasan | Tujuan |
| --- | --- |
| UNIQUE `orders.order_number` | Nomor pesanan tidak ganda (BR-07) |
| UNIQUE `orders.idempotency_key` | Mencegah pesanan ganda (BR-06) |
| UNIQUE `payments (provider, provider_ref)` | Satu referensi PG tidak tercatat dua kali |
| UNIQUE `payment_transactions (provider_event_id, event_type)` | Webhook diproses sekali |
| Satu pembayaran aktif per pesanan (indeks parsial pada status PENDING) | Mencegah dua pembayaran aktif |
| UNIQUE `daily_menus (product_id, menu_date)` | Satu entri per produk per tanggal |
| CHECK `total_qty >= 0`, `sold_qty >= 0`, `reserved_qty >= 0` | Stok tidak negatif (BR-02) |
| CHECK `sold_qty + reserved_qty <= total_qty` | Tidak ada overselling |
| UNIQUE `vouchers.code` (tidak peka huruf besar kecil) | Kode voucher unik |
| UNIQUE `reviews.order_item_id` | Satu ulasan per item pesanan |
| Indeks pada `orders (status, service_date)` dan `orders (user_id, created_at)` | Kecepatan daftar pesanan dan riwayat |
| Indeks pada `payments (status, expires_at)` | Scheduler kedaluwarsa |

### 9.7 Retensi dan Pencadangan Data

| Data | Kebijakan usulan **\[KEPUTUSAN USAHA\]** |
| --- | --- |
| Pesanan, pembayaran, dan stok | Disimpan permanen untuk pembukuan |
| Keranjang guest kedaluwarsa | Dihapus otomatis setelah 7 hari |
| Payload mentah webhook | Disimpan minimal 12 bulan untuk audit |
| Log aktivitas admin | Minimal 12 bulan |
| Backup database | Harian, simpan 14 hari, uji pemulihan berkala |
| Data pribadi yang diminta dihapus | Dianonimkan, bukan dihapus fisik, bila terkait transaksi |

---

## BAB X: BUSINESS RULES, VALIDASI, DAN KEAMANAN

### 10.1 Daftar Business Rules

| Kode | Aturan | Penerapan |
| --- | --- | --- |
| BR-01 | Produk yang habis tidak dapat dipesan | Tersedia = 0 menonaktifkan tombol tambah; validasi ulang di server saat Buat Pesanan |
| BR-02 | Stok tidak boleh negatif | Pembaruan bersyarat dan CHECK di database; permintaan melebihi sisa ditolak |
| BR-03 | Harga transaksi memakai snapshot saat checkout | Harga disalin ke order\_items; perubahan harga setelah itu tidak memengaruhi pesanan |
| BR-04 | Satu pesanan hanya untuk satu tanggal layanan | Keranjang dipisah per tanggal di checkout |
| BR-05 | Pembayaran harus terverifikasi sebelum pesanan diproses | Pesanan baru dapat dikonfirmasi admin setelah status PEMBAYARAN\_BERHASIL; pengecualian pembayaran di tempat tidak termasuk MVP **\[KEPUTUSAN USAHA\]** |
| BR-06 | Transaksi tidak boleh diproses dua kali | Idempotency key pada checkout; idempotensi pada webhook; batasan unik di database |
| BR-07 | Setiap pesanan memiliki nomor unik | Format DR-YYMMDD-XXXXX dengan batasan unik |
| BR-08 | Voucher harus memenuhi ketentuan | Validasi periode, kuota, minimal belanja, batas per customer, layanan berlaku, dan penggabungan; diperiksa ulang saat Buat Pesanan |
| BR-09 | Jadwal mengikuti jam operasional | Slot hanya dalam jam buka, di luar hari libur, memenuhi lead time dan kapasitas |
| BR-10 | Pembatalan oleh customer mengikuti kebijakan usaha | Usulan: langsung sebelum Dikonfirmasi; setelahnya lewat admin; tidak dapat setelah Dikirim atau Siap Diambil **\[KEPUTUSAN USAHA\]** |
| BR-11 | Stok kembali saat batal setelah bayar hanya jika makanan belum dimasak | Admin memilih Kembalikan atau Tidak kembalikan; keduanya dicatat di stock\_movements |
| BR-12 | Stok diperbarui konsisten saat pesanan berhasil atau batal | RESERVE saat dibuat, COMMIT saat berhasil, RELEASE saat batal atau kedaluwarsa, semuanya dalam satu transaksi dengan perubahan status |
| BR-13 | Reservasi stok punya batas waktu | Pesanan tanpa bayar sampai expires\_at otomatis kedaluwarsa dan stok dilepas |
| BR-14 | Hanya satu pembayaran aktif per pesanan | Mengganti metode membatalkan pembayaran lama lebih dulu |
| BR-15 | Hasil pembayaran hanya ditentukan webhook atau cek status server | Return URL dan klik tombol di browser tidak dianggap bukti bayar |
| BR-16 | Nominal pembayaran harus sama persis dengan total pesanan | Selisih ditandai MISMATCH dan tidak diproses otomatis |
| BR-17 | Status pesanan hanya berubah lewat transisi sah | State machine di backend (bagian 7.9) menolak lompatan status |
| BR-18 | Pesanan dan pembayaran tidak dapat dihapus | Koreksi dilakukan dengan status dan catatan; hanya soft delete untuk master data |
| BR-19 | Pesanan bernilai Rp0 tidak melewati payment gateway | Bila total menjadi Rp0, pesanan langsung berstatus PEMBAYARAN\_BERHASIL dengan metode TANPA\_PEMBAYARAN. Apakah kondisi ini diizinkan atau voucher dibatasi agar total minimal tertentu: **\[KEPUTUSAN USAHA\]** |
| BR-20 | Menu harian memiliki tanggal berlaku dan kuota sendiri | Setiap produk per tanggal memiliki baris inventory sendiri; kuota satu tanggal tidak berbagi dengan tanggal lain |
| BR-21 | Ulasan hanya untuk pesanan berstatus SELESAI | Hanya pemilik pesanan, sekali per item, dalam batas waktu ulasan |
| BR-22 | ShopeeFood dan GoFood bukan jalur pembayaran website | Hanya tautan pengalihan; tidak membuat order dan tidak memengaruhi stok website |
| BR-23 | Perubahan harga, tarif, atau voucher hanya berlaku untuk pesanan baru | Pesanan lama memakai snapshot |
| BR-24 | Delivery hanya untuk wilayah yang terlayani | Wilayah di luar zona aktif ditolak, pickup tetap ditawarkan |
| BR-25 | Penyesuaian stok manual wajib beralasan | Alasan dan pelaku dicatat di stock\_movements |

### 10.2 Matriks Validasi Input

| Data | Aturan validasi | Pesan untuk pengguna (contoh) |
| --- | --- | --- |
| Nama customer | Wajib, 2 sampai 60 karakter, tanpa tag HTML | Nama minimal 2 karakter |
| Nomor WhatsApp | Wajib untuk checkout; diawali 08 atau 62 atau +62; 9 sampai 14 digit; dinormalkan ke 62 | Format nomor belum sesuai |
| Email | Opsional; format valid | Format email belum sesuai |
| Password | Minimal 8 karakter, kombinasi huruf dan angka | Password minimal 8 karakter dengan huruf dan angka |
| Alamat | Wajib untuk delivery; minimal 10 karakter; zona wajib dipilih | Lengkapi alamat dan pilih kecamatan |
| Jumlah item | Bilangan bulat, minimal 1, maksimal sisa stok dan batas per pesanan | Sisa hanya X porsi |
| Catatan item | Maks 150 karakter, teks biasa | Catatan terlalu panjang |
| Catatan pesanan | Maks 200 karakter | Catatan terlalu panjang |
| Tanggal layanan | Tidak di masa lalu, tidak melebihi batas pre-order, bukan hari libur | Tanggal tidak tersedia |
| Slot | Dalam jam operasional, kapasitas belum penuh, memenuhi lead time | Slot sudah penuh, pilih slot lain |
| Kode voucher | Maks 30 karakter, alfanumerik, tidak peka huruf besar kecil | Kode voucher tidak dikenal |
| Harga produk (admin) | Bilangan bulat lebih dari 0 | Harga harus lebih dari 0 |
| Kuota (admin) | Bilangan bulat tidak negatif, tidak di bawah terjual ditambah ditahan | Kuota tidak boleh di bawah jumlah yang sudah terjual dan ditahan |
| Foto produk | JPG, PNG, atau WebP; maks 2 MB; diperiksa tipe sebenarnya (bukan hanya ekstensi) | Format atau ukuran foto tidak sesuai |
| Rating | Bilangan bulat 1 sampai 5 | Pilih rating 1 sampai 5 |

Semua validasi dilakukan **dua kali**: di frontend untuk kenyamanan pengguna, dan di backend sebagai penentu. Frontend tidak pernah dianggap sebagai kontrol keamanan.

### 10.3 Keamanan Aplikasi

| Area | Kontrol |
| --- | --- |
| Autentikasi | Password di-hash (bcrypt atau argon2), pembatasan percobaan login, 2FA untuk Owner, sesi dengan masa berlaku, cookie HttpOnly dan Secure |
| Otorisasi | Pemeriksaan peran di backend untuk setiap endpoint (RBAC), mengikuti matriks BAB III. Pencegahan akses data milik orang lain (customer hanya melihat pesanannya sendiri, termasuk di pelacakan guest) |
| Injeksi | Query berparameter atau ORM, tanpa penggabungan string SQL |
| XSS | Output di-escape; catatan, nama, dan ulasan diperlakukan sebagai teks biasa; Content Security Policy |
| CSRF | Token CSRF atau cookie SameSite untuk aksi yang mengubah data |
| Upload berkas | Validasi tipe dan ukuran, nama berkas diganti acak, disimpan di storage terpisah, tidak dieksekusi |
| Rate limiting | Login, pendaftaran, cek voucher, cek pelacakan guest, checkout, dan webhook |
| Transport | HTTPS wajib dan HSTS |
| Rahasia | Kunci API dan kredensial di variabel lingkungan atau secret manager; tidak masuk repositori |
| Header keamanan | Konfigurasi header standar (CSP, X-Content-Type-Options, X-Frame-Options atau frame-ancestors, Referrer-Policy) |
| Dependensi | Pemindaian kerentanan dependensi secara berkala |
| Log dan audit | Log aktivitas admin (perubahan harga, stok, status, pengaturan, akses ekspor) berisi siapa, kapan, nilai lama dan baru. Log tidak menyimpan password atau rahasia |
| Pemantauan | Peringatan untuk lonjakan kegagalan webhook, kegagalan login, dan galat server |
| Pencadangan | Backup terenkripsi dan uji pemulihan berkala |

### 10.4 Perlindungan Data Pribadi

1. Data yang dikumpulkan dibatasi pada kebutuhan pemesanan: nama, nomor WhatsApp, alamat, dan email (opsional).
2. Halaman Kebijakan Privasi menjelaskan data yang dikumpulkan, tujuan, dan hak pengguna, serta ditautkan dari checkout dan pendaftaran.
3. Akses data pelanggan di dashboard dibatasi sesuai peran dan setiap ekspor tercatat.
4. Permintaan penghapusan akun diproses dengan anonimisasi data pribadi.
5. Kepatuhan terhadap peraturan pelindungan data pribadi yang berlaku di Indonesia perlu ditinjau oleh pihak yang berkompeten sebelum peluncuran. Dokumen ini tidak menggantikan nasihat hukum. **\[VERIFIKASI PIHAK KETIGA\]**

### 10.5 Penanganan Kesalahan dan Kondisi Khusus

| Kondisi | Penanganan |
| --- | --- |
| Dua customer memesan porsi terakhir bersamaan | Penguncian atau pembaruan bersyarat; yang kedua menerima pesan stok habis |
| Koneksi putus saat Buat Pesanan | Idempotency key; customer membuka Pesanan Saya dan melihat pesanan yang terbentuk, bukan membuat ulang |
| Server mati setelah pesanan dibuat sebelum permintaan ke PG | Pesanan tetap menunggu; customer dapat menekan Coba Lagi; scheduler menutup pesanan jika melewati batas waktu |
| Harga produk diubah saat customer di checkout | Total dihitung ulang saat Buat Pesanan dan perubahan ditampilkan sebelum pembayaran |
| Menu dinonaktifkan saat sudah di keranjang | Baris ditandai tidak tersedia dan tidak dapat di-checkout |
| Admin mengubah kuota di bawah jumlah terjual | Ditolak oleh validasi dan CHECK database |
| Jam operasional berubah | Berlaku untuk slot baru; pesanan yang sudah dibuat tidak berubah |
| Customer tidak ada saat pengantaran | Alur gagal antar pada diagram 7.11 mengikuti kebijakan usaha |

---

## BAB XI: UI/UX DAN DESIGN SYSTEM

### 11.1 Prinsip Desain

Identitas visual: **modern, minimalis, feminin, hangat, bersih**, dengan kesan usaha masakan rumahan yang profesional. Prinsip penerapannya:

1. **Foto makanan adalah bintang.** Antarmuka dibuat tenang (banyak ruang kosong, warna lembut) agar foto menu menonjol.
2. **Hangat, bukan manis berlebihan.** Pink dipakai sebagai aksen dan latar lembut, sementara teks memakai cokelat tua agar terbaca tegas dan terasa "rumahan".
3. **Jalan menuju pesan sependek mungkin.** Tombol utama selalu jelas dan konsisten.
4. **Mobile-first.** Mayoritas pemesan kemungkinan memakai ponsel. Rancang dari layar kecil lalu perluas.
5. **Konsisten tetapi tidak sama.** Customer Website dan Admin Dashboard berbagi token warna, huruf, dan komponen dasar, namun navigasi dan kepadatan informasinya berbeda (bagian 11.12).

### 11.2 Palet Warna

| Peran | Nama | HEX | Penggunaan |
| --- | --- | --- | --- |
| Latar lembut | Soft Pink | `#FBE3E8` | Latar section, banner, badge ringan, hover baris |
| Latar lembut lapis dua | Blush | `#F6C9D3` | Chip aktif ringan, ilustrasi, garis aksen |
| Aksen utama | Dusty Pink | `#C98B9A` | Ikon, garis, aksen dekoratif, latar dengan teks cokelat tua |
| Aksi utama | Dusty Pink Deep | `#A85A6D` | Tombol utama (teks putih), tautan penting, tab aktif |
| Aksi utama saat hover | Rose Dark | `#8F4A5C` | Hover dan tekan tombol utama |
| Latar halaman | Cream | `#FFF8F0` | Latar utama halaman customer |
| Permukaan | White | `#FFFFFF` | Kartu, input, modal, tabel |
| Permukaan alternatif | Cream Deep | `#F6EBDD` | Latar bagian sekunder, area footer |
| Garis | Border Rose | `#EAD7D0` | Border kartu dan input |
| Teks utama | Dark Brown | `#4A2F2A` | Judul dan teks isi |
| Teks sekunder | Brown Muted | `#7A5C55` | Keterangan, placeholder tegas, label kecil |
| Berhasil | Sage | `#4F8A6B` | Pembayaran berhasil, stok tersedia |
| Peringatan | Honey | `#D9A441` | Pending, stok menipis |
| Galat | Brick | `#C0504D` | Gagal, kedaluwarsa, validasi |
| Informasi | Slate Blue | `#5B86A6` | Info netral, status diproses |

**Aturan penggunaan warna:**

- Proporsi anjuran: sekitar 60 persen Cream dan White, 25 persen Soft Pink, 10 persen Dusty Pink, 5 persen aksen status.
- Teks isi selalu Dark Brown atau Brown Muted di atas White atau Cream. Teks putih hanya di atas Dusty Pink Deep atau Rose Dark.
- Kombinasi Dusty Pink `#C98B9A` dengan teks putih **tidak dipakai** untuk teks kecil karena kontrasnya kurang. Pakai teks Dark Brown di atasnya.
- Perkiraan kontras: Dark Brown di atas White dan Cream berada jauh di atas 7:1, Brown Muted di atas White sekitar 6:1, putih di atas Dusty Pink Deep sekitar 4,8:1. Angka ini perkiraan; verifikasi semua pasangan warna dengan alat pemeriksa kontras sebelum finalisasi agar memenuhi WCAG AA.
- Warna status tidak menjadi satu-satunya penanda. Selalu sertakan ikon atau teks.

### 11.3 Token Desain

```css
:root {
  /* Warna */
  --color-soft-pink: #FBE3E8;
  --color-blush: #F6C9D3;
  --color-dusty-pink: #C98B9A;
  --color-primary: #A85A6D;
  --color-primary-hover: #8F4A5C;
  --color-cream: #FFF8F0;
  --color-cream-deep: #F6EBDD;
  --color-white: #FFFFFF;
  --color-border: #EAD7D0;
  --color-text: #4A2F2A;
  --color-text-muted: #7A5C55;
  --color-success: #4F8A6B;
  --color-warning: #D9A441;
  --color-error: #C0504D;
  --color-info: #5B86A6;

  /* Tipografi */
  --font-heading: 'Playfair Display', Georgia, serif;
  --font-body: 'Nunito', 'Segoe UI', system-ui, sans-serif;

  /* Jarak (kelipatan 4 px) */
  --space-1: 4px;  --space-2: 8px;  --space-3: 12px;
  --space-4: 16px; --space-6: 24px; --space-8: 32px; --space-12: 48px;

  /* Bentuk */
  --radius-input: 10px;
  --radius-card: 16px;
  --radius-pill: 999px;
  --shadow-card: 0 2px 12px rgba(74, 47, 42, 0.08);
}
```

Catatan: jika memakai Tailwind, token yang sama dipetakan ke konfigurasi tema agar developer frontend dan desainer memakai satu sumber nilai.

### 11.4 Tipografi

| Gaya | Font | Ukuran desktop / mobile | Bobot | Penggunaan |
| --- | --- | --- | --- | --- |
| Display (H1) | Playfair Display | 40 / 28 px | 700 | Hero dan judul halaman utama |
| Judul section (H2) | Playfair Display | 28 / 22 px | 600 | Judul section homepage |
| Subjudul (H3) | Nunito | 20 / 18 px | 700 | Judul kartu, grup form |
| Teks isi | Nunito | 16 / 16 px | 400 | Deskripsi dan isi |
| Teks kecil | Nunito | 14 / 14 px | 400 | Keterangan, label |
| Teks mikro | Nunito | 12 / 12 px | 600 | Badge, keterangan tabel |
| Angka harga | Nunito | 18 sampai 24 px | 800 | Harga dan total |

Catatan: Playfair Display hanya untuk judul di Customer Website. **Admin Dashboard memakai Nunito untuk seluruh teks** agar tabel dan angka mudah dibaca dan tidak terasa berat. Tinggi baris isi 1,5 dan panjang baris maksimal sekitar 70 karakter. Ukuran teks input minimal 16 px di mobile agar browser tidak memperbesar layar saat fokus. Font diberi fallback agar halaman tetap terbaca jika font gagal dimuat.

### 11.5 Komponen Dasar

#### Button

| Varian | Tampilan | Penggunaan |
| --- | --- | --- |
| Primary | Latar Dusty Pink Deep, teks putih, sudut pill | Tambah ke Keranjang, Checkout, Bayar |
| Secondary | Latar putih, border Dusty Pink Deep, teks Dusty Pink Deep | Lihat Menu, Pesan Lagi |
| Ghost / Text | Tanpa latar, teks Dusty Pink Deep | Aksi tersier, Batal |
| Danger | Latar Brick, teks putih | Hapus, Batalkan pesanan (hanya admin dan konfirmasi) |
| Marketplace | Latar putih, border Border Rose, ikon platform | Pesan via ShopeeFood atau GoFood (dibedakan dari tombol bayar) |

Ukuran: Large 48 px (aksi utama mobile), Medium 40 px, Small 32 px. Area sentuh minimal 44 px. Status: default, hover, fokus (cincin 2 px Dusty Pink), ditekan, nonaktif (opasitas 50 persen dengan kursor tidak diizinkan), dan loading (spinner, teks tetap, klik ditahan agar tidak ganda).

#### Input Field

Latar putih, border Border Rose, sudut 10 px, tinggi 44 px. Label di atas field (bukan hanya placeholder). Status fokus: border Dusty Pink Deep. Status galat: border Brick dengan pesan dan ikon di bawah field. Status berhasil: ikon centang ringan. Teks bantu berukuran 14 px Brown Muted. Komponen khusus: stepper jumlah (minus, angka, plus), pemilih tanggal, pemilih slot (chip), kolom voucher dengan tombol Terapkan, dan area catatan dengan penghitung karakter.

#### Product Card

| Elemen | Spesifikasi |
| --- | --- |
| Foto | Rasio 4:3, sudut atas melengkung 16 px, lazy-load |
| Label | Pojok kiri atas: Baru, Best Seller, Promo. Pojok kanan atas: Habis (dengan lapisan abu pada foto) |
| Nama | Maksimal dua baris, Nunito 700 |
| Deskripsi singkat | Satu baris, dipotong |
| Harga | Harga utama tebal; harga coret kecil bila ada diskon |
| Rating | Bintang dan jumlah ulasan (jika ada) |
| Sisa kuota | Teks Honey "Sisa 3" bila di bawah ambang |
| Aksi | Tombol bulat "+" atau tombol Tambah; berubah menjadi stepper setelah ditambahkan |
| Hover | Naik 2 px dengan bayangan lembut |

#### Navigation (Customer)

| Perangkat | Pola |
| --- | --- |
| Desktop | Bar atas tetap: logo, menu (Beranda, Menu, Tentang, Kontak), pencarian, ikon akun, ikon keranjang dengan lencana jumlah |
| Tablet | Seperti desktop, menu ringkas ke dalam hamburger |
| Mobile | Bar atas ringkas (logo, pencarian, keranjang) dan bilah navigasi bawah tetap: Beranda, Menu, Pesanan, Akun. Tombol keranjang melayang bila ada isi |

Breadcrumb di katalog dan detail produk. Bilah kategori dapat digeser horizontal di mobile.

### 11.6 Antarmuka Shopping Cart

- **Desktop:** halaman keranjang dua kolom. Kiri daftar item, kanan ringkasan tetap (sticky) berisi subtotal, kolom voucher, ongkir (muncul setelah checkout), dan total, dengan tombol Checkout.
- **Mobile:** daftar item satu kolom dengan bilah total dan tombol Checkout menempel di bawah layar.
- **Item:** foto kecil, nama, tanggal layanan, catatan (dapat diubah), stepper jumlah, harga baris, tombol hapus. Baris bermasalah (stok berubah) diberi latar Soft Pink dengan pesan dan tombol Sesuaikan.
- **Keranjang kosong:** ilustrasi sederhana, teks ramah, dan tombol Lihat Menu Hari Ini.
- **Mini cart:** pratinjau (drawer) dari ikon keranjang di desktop.

### 11.7 Antarmuka Checkout

- Pola satu halaman bertahap dengan indikator langkah: **Data, Layanan dan Jadwal, Pembayaran, Tinjau**. Di mobile, tiap langkah berupa akordeon yang terbuka berurutan.
- Pemilih Delivery atau Pickup berbentuk dua kartu besar; memilih Pickup menyembunyikan alamat dan menampilkan lokasi usaha.
- Pemilih slot berupa chip waktu; slot penuh tampil abu dengan label Penuh.
- Ringkasan pesanan tetap terlihat (kanan di desktop, ringkas di atas tombol bayar di mobile).
- Setiap galat validasi ditampilkan di field terkait dan ringkasan di atas form; fokus otomatis ke galat pertama.
- Tombol utama "Buat Pesanan dan Bayar" menampilkan total, dinonaktifkan sementara selama proses.

### 11.8 Antarmuka Pembayaran

| Elemen | Spesifikasi |
| --- | --- |
| Pemilih metode | Kartu radio dengan logo metode: QRIS, Virtual Account (dengan pilihan bank), ShopeePay. Metode tidak aktif tidak ditampilkan |
| Halaman QRIS | Kode QR besar di kartu putih, nominal, hitung mundur, langkah singkat, tombol Cek Status dan Ganti Metode |
| Halaman VA | Nama bank, nomor VA dengan tombol Salin, nominal dengan tombol Salin, hitung mundur, tab petunjuk ATM, mobile banking |
| ShopeePay | Layar peralihan dengan pesan "Mengalihkan ke ShopeePay", lalu halaman status saat kembali |
| Status | Banner berwarna: Pending (Honey), Berhasil (Sage), Gagal (Brick), Kedaluwarsa (abu). Perubahan status diumumkan juga untuk pembaca layar |
| Keamanan | Ikon gembok dan teks ringkas bahwa pembayaran diproses penyedia resmi; tidak ada kolom data kartu di website |

### 11.9 Admin Dashboard: Sidebar, Kartu, Tabel, Dialog

**Sidebar.** Lebar 248 px di desktop, dapat diciutkan menjadi 72 px (hanya ikon). Latar White dengan border kanan; item aktif memakai latar Soft Pink dan teks Dusty Pink Deep, dengan garis aksen di kiri. Kelompok menu mengikuti bagian BAB VI (Ringkasan, Katalog, Operasional, Keuangan, Pemasaran, Pelanggan dan sistem). Di tablet berupa drawer; di mobile dibuka lewat tombol menu. Bar atas memuat pencarian cepat (nomor pesanan atau nama), lonceng notifikasi, dan menu akun.

**Dashboard cards.** Kartu putih berbayang lembut dengan ikon dalam lingkaran Soft Pink, angka besar (Nunito 800, 28 px), label kecil, dan indikator perubahan terhadap periode sebelumnya (panah dan persen). Kartu yang memerlukan tindakan (pesanan perlu konfirmasi) memakai aksen Honey dan dapat diklik. Grafik memakai Dusty Pink dan Slate Blue; tidak lebih dari tiga seri per grafik.

**Table management.**

| Elemen | Spesifikasi |
| --- | --- |
| Header | Tetap (sticky), dapat diurutkan per kolom |
| Toolbar | Pencarian, filter (status, tanggal, metode), tombol ekspor |
| Baris | Tinggi 52 px, hover Soft Pink ringan, klik untuk detail |
| Status | Badge pill berwarna (lihat tabel di bawah) |
| Aksi baris | Menu titik tiga untuk aksi sekunder; aksi utama berupa tombol |
| Aksi massal | Centang baris lalu bilah aksi massal muncul |
| Paginasi | 20 baris per halaman, pilihan 50 dan 100 |
| Kondisi kosong | Ilustrasi ringan dan petunjuk |
| Mobile | Tabel berubah menjadi daftar kartu, atau tabel dapat digulir horizontal di dalam wadahnya |

**Warna badge status pesanan:**

| Status | Warna |
| --- | --- |
| Menunggu Pembayaran | Honey |
| Pembayaran Berhasil | Sage |
| Dikonfirmasi, Diproses | Slate Blue |
| Dikirim, Siap Diambil | Dusty Pink Deep |
| Selesai | Sage (versi gelap) |
| Dibatalkan | Brick |
| Kedaluwarsa | Abu hangat |

**Modal dan confirmation dialog.**

| Jenis | Penggunaan | Aturan |
| --- | --- | --- |
| Modal formulir | Tambah atau ubah data singkat (kategori, kurir) | Judul jelas, tombol Simpan dan Batal, Esc dan klik latar menutup bila tidak ada perubahan belum tersimpan |
| Dialog konfirmasi biasa | Aksi yang dapat dipulihkan (nonaktifkan menu) | Kalimat tindakan jelas, tombol utama berlabel aksi (bukan sekadar Ya) |
| Dialog konfirmasi berisiko | Batalkan pesanan, refund, hapus, ubah pengaturan pembayaran | Menjelaskan akibat (stok, dana), meminta alasan wajib, dan untuk aksi paling berisiko meminta ketik kata kunci atau password; tombol Danger |
| Toast | Umpan balik singkat setelah simpan | Hilang otomatis 4 detik, dapat ditutup, tidak menutupi tombol utama |
| Drawer | Detail pesanan | Panel dari kanan agar admin tetap melihat daftar |

### 11.10 Responsive Design

| Perangkat | Lebar | Grid | Catatan |
| --- | --- | --- | --- |
| Mobile | di bawah 640 px | 4 kolom, kartu produk 2 per baris | Navigasi bawah, tombol utama menempel di bawah, input 16 px |
| Tablet | 640 sampai 1023 px | 8 kolom, kartu produk 3 per baris | Sidebar admin berupa drawer, tabel dapat digulir |
| Desktop | 1024 px ke atas | 12 kolom, kartu produk 4 per baris, lebar maksimal konten 1200 px | Sidebar admin tetap, ringkasan keranjang sticky |

Aturan umum: gambar responsif dengan `srcset`, tidak ada gulir horizontal pada body, area sentuh minimal 44 px, dan layar ponsel kecil (320 px) tetap dapat dipakai.

### 11.11 Aksesibilitas dan Kondisi Antarmuka

1. Kontras teks memenuhi WCAG AA; seluruh fungsi dapat dioperasikan dengan keyboard dan memiliki indikator fokus terlihat.
2. Gambar produk memiliki teks alternatif (nama produk).
3. Form memiliki label terhubung dan pesan galat yang dibacakan pembaca layar.
4. Kondisi yang harus dirancang untuk setiap daftar dan halaman: **memuat (skeleton), kosong, galat, dan berhasil.**
5. Animasi singkat dan halus (maks 200 ms) dan menghormati pengaturan pengurangan gerak dari perangkat.

### 11.12 Perbedaan Customer Website dan Admin Dashboard

| Aspek | Customer Website | Admin Dashboard |
| --- | --- | --- |
| Tujuan antarmuka | Membuat orang ingin memesan | Membuat staf bekerja cepat dan akurat |
| Navigasi | Bar atas dan navigasi bawah di mobile | Sidebar bergrup dan bar atas |
| Kepadatan | Longgar, banyak foto | Padat, banyak tabel dan angka |
| Huruf | Playfair Display untuk judul, Nunito untuk isi | Nunito saja |
| Latar | Cream | Putih dengan kanvas Cream sangat muda |
| Warna dominan | Soft Pink dan Cream | Putih dengan aksen Dusty Pink |
| Perangkat utama | Mobile | Desktop dan tablet |
| Interaksi utama | Tombol besar, alur linear | Filter, tabel, aksi massal, drawer |
| Konsistensi bersama | Token warna, radius, ikon, tombol, input, badge, dan nada bahasa yang sama |  |

---

## BAB XII: PRIORITAS PENGEMBANGAN DAN ROADMAP IMPLEMENTASI

### 12.1 Dasar Penentuan Prioritas

Fitur dikelompokkan dengan tiga pertanyaan: (1) apakah usaha tidak dapat menerima dan menyelesaikan pesanan tanpa fitur ini, (2) apakah ada risiko uang atau stok bila fitur ini tidak ada, (3) apakah fitur ini bergantung pada hal yang belum pasti (misalnya persetujuan PG). Fitur yang menjawab ya pada (1) atau (2) masuk MVP.

### 12.2 MVP: Fitur Wajib untuk Peluncuran Awal

| Fitur | Alasan masuk MVP |
| --- | --- |
| Kategori dan Menu Management (A02, A06) | Tanpa katalog tidak ada yang dijual |
| Today's Menu dengan kuota (A03) dan Inventory dasar (A09) | Inti model bisnis masakan harian dan pencegah overselling |
| Homepage, katalog, pencarian dan filter dasar, detail menu | Customer perlu menemukan dan memilih |
| Keranjang dengan validasi stok | Syarat checkout |
| Checkout delivery dan pickup, jadwal, zona ongkir (A12 dasar) | Menentukan kapan dan ke mana pesanan dikirim |
| Pembayaran QRIS dan Virtual Account melalui PG, webhook, kedaluwarsa | Pembayaran terverifikasi otomatis mengurangi pekerjaan manual dan risiko |
| Order Management dan status (A07), tracking customer | Admin perlu memproses, customer perlu kepastian |
| Payment Management dasar (A08), pengecualian dan cek status | Menangani mismatch dan pembayaran terlambat |
| Akun customer dasar dan guest checkout dengan nomor WhatsApp | Mengurangi hambatan pesan pertama |
| Tombol pengalihan ShopeeFood dan GoFood (tautan) | Murah, tidak bergantung teknis, memperluas jangkauan |
| Dashboard Overview dasar dan laporan penjualan sederhana | Pemilik perlu melihat omzet dan pesanan |
| Content Management dasar (banner, kontak, jam operasional) dan Settings | Jam operasional dan tautan dikelola tanpa kode |
| Keamanan dasar, log aktivitas, backup | Tidak dapat ditawar untuk sistem yang menyimpan data dan uang |
| Notifikasi dasar (email atau tautan WhatsApp manual) | Customer dan admin tahu ada perubahan |

### 12.3 Phase 2: Pengembangan Lanjutan

| Fitur | Alasan |
| --- | --- |
| ShopeePay | Bergantung hasil verifikasi dukungan PG dan onboarding |
| Promotion Management lengkap (voucher, gratis ongkir, diskon produk) | Menambah penjualan, tetapi usaha dapat beroperasi tanpa promo di awal; tampilan dan aturan perhitungan sudah disiapkan di MVP |
| Review dan Rating, Review Management | Membangun kepercayaan setelah ada pesanan selesai |
| Best Seller otomatis dan New Arrivals terjadwal | Memerlukan data penjualan terkumpul |
| Invoice PDF, Pesan Lagi, riwayat lengkap | Kenyamanan pelanggan berulang |
| Customer Management lengkap | Bernilai setelah ada basis pelanggan |
| Rekonsiliasi otomatis dan refund via PG | Penting saat volume transaksi bertambah |
| Sales Analytics lengkap dan ekspor | Dari laporan dasar menjadi analisis |
| Notifikasi otomatis WhatsApp | Bergantung penyedia resmi dan biaya |
| Peran Owner dan Admin yang lebih granular, 2FA | Pengamanan lanjutan |
| Tampilan produksi dapur per tanggal | Efisiensi dapur |

### 12.4 Phase 3: Integrasi dan Otomatisasi Tambahan

| Fitur | Catatan |
| --- | --- |
| Ongkir berbasis jarak dengan peta | Memerlukan layanan peta berbayar |
| Integrasi kurir pihak ketiga | **\[VERIFIKASI PIHAK KETIGA\]** |
| Pencatatan atau impor penjualan marketplace untuk analitik gabungan | Sebatas input manual atau impor berkas, kecuali ada kerja sama resmi |
| Pemesanan berlangganan atau paket katering mingguan | Perlu desain bisnis tersendiri |
| Rekomendasi personal berdasarkan riwayat | Setelah data cukup |
| Notifikasi stok kembali tersedia | Fitur tambahan |
| Program loyalitas atau poin | Fitur pemasaran lanjutan |
| Aplikasi PWA (dapat dipasang di ponsel) | Peningkatan pengalaman mobile |

### 12.5 Ketergantungan Antarfitur

```mermaid
flowchart LR
    A["Kategori dan Menu"] --> B["Menu Hari Ini dan Inventory"]
    B --> C["Katalog dan Detail Menu"]
    C --> D["Keranjang"]
    D --> E["Checkout dan Jadwal"]
    F["Zona Delivery dan Slot"] --> E
    E --> G["Payment Gateway dan Webhook"]
    G --> H["Order Management"]
    H --> I["Order Tracking"]
    H --> J["Review dan Rating"]
    G --> K["Rekonsiliasi"]
    L["Promosi dan Voucher"] --> D
    H --> M["Sales Analytics"]
    M --> N["Best Seller otomatis"]
    O["Verifikasi dukungan PG"] --> G
    O --> P["ShopeePay"]
```

Implikasi utama: (1) **verifikasi dan onboarding PG harus dimulai sejak awal** karena prosesnya di luar kendali tim dan menjadi jalur kritis peluncuran, (2) data master dan inventory harus selesai sebelum keranjang, dan (3) Order Management harus siap bersamaan dengan pembayaran agar pesanan yang masuk dapat langsung diproses.

### 12.6 Roadmap Implementasi (Perkiraan)

Durasi bergantung ukuran tim dan keputusan usaha. Angka berikut asumsi awal untuk tim kecil (1 sampai 2 developer, 1 desainer) dan harus disesuaikan setelah estimasi teknis.

| Tahap | Perkiraan durasi | Hasil |
| --- | --- | --- |
| 0. Persiapan | 1 sampai 2 minggu | Keputusan usaha (bagian 13.3), pemilihan dan pendaftaran PG, matriks verifikasi terisi, materi foto dan konten |
| 1. Desain | 2 sampai 3 minggu (paralel dengan tahap 0 akhir) | Design system, wireframe dan prototipe halaman utama, keranjang, checkout, pembayaran, dan dashboard |
| 2. Fondasi backend | 2 sampai 3 minggu | Autentikasi, database dan migrasi, master data, inventory, API dasar |
| 3. Customer Website MVP | 3 sampai 4 minggu | Homepage, katalog, detail, keranjang, checkout, akun |
| 4. Pembayaran dan pesanan | 2 sampai 3 minggu | Integrasi PG sandbox, webhook, kedaluwarsa, order management, tracking |
| 5. Admin Dashboard MVP | 3 sampai 4 minggu (paralel dengan tahap 3 dan 4) | Modul MVP BAB VI |
| 6. Pengujian dan perbaikan | 2 sampai 3 minggu | UAT bersama pemilik, uji beban ringan, uji keamanan dasar |
| 7. Soft launch | 1 sampai 2 minggu | Peluncuran terbatas (pelanggan terpilih), pemantauan, perbaikan |
| 8. Peluncuran penuh | - | Pembukaan umum, mulai Phase 2 |

### 12.7 Rencana Pengujian

| Jenis | Fokus |
| --- | --- |
| Fungsional | Semua alur BAB VII, termasuk percabangan gagal |
| Perhitungan | Subtotal, voucher dengan batas maksimal, ongkir, pembulatan, contoh simulasi 5.8 sebagai kasus uji |
| Konkurensi | Dua pembeli memesan porsi terakhir bersamaan; klik ganda; ulang webhook |
| Pembayaran | Sandbox PG untuk berhasil, gagal, kedaluwarsa, nominal salah, bayar terlambat, webhook berulang dan terbalik urutan |
| Keamanan | Otorisasi antar-peran, pengujian injeksi dan XSS dasar, validasi tanda tangan webhook palsu |
| Responsif | Ponsel kecil, tablet, desktop; peramban umum |
| Penerimaan pengguna (UAT) | Pemilik dan staf menjalankan skenario harian nyata |
| Pemulihan | Uji restore backup |

### 12.8 Risiko Utama dan Mitigasi

| Risiko | Dampak | Mitigasi |
| --- | --- | --- |
| Onboarding PG lama atau metode tidak didukung | Peluncuran tertunda atau metode berkurang | Mulai lebih awal, siapkan metode cadangan, desain konfigurasi metode dinamis |
| Overselling karena stok tidak konsisten | Pesanan tidak dapat dipenuhi, komplain | Reservasi stok, penguncian database, CHECK constraint, uji konkurensi |
| Stok marketplace tidak sinkron dengan website | Pesanan ganda atau kehabisan di salah satu kanal | Prosedur operasional penutupan manual, catat sebagai keterbatasan |
| Admin salah mengubah status atau harga | Data keliru | Konfirmasi, log aktivitas, state machine |
| Foto menu berkualitas rendah | Konversi rendah | Panduan foto, kompresi dan rasio seragam |
| Beban kerja dapur melebihi kapasitas pada jam tertentu | Keterlambatan | Kapasitas slot dan kuota harian |

---

## BAB XIII: KESIMPULAN DAN REKOMENDASI PENGEMBANGAN

### 13.1 Kesimpulan

Dokumen ini memetakan website pemesanan homemade food dari sisi bisnis sampai teknis. Beberapa kesimpulan utama:

1. **Inti sistem adalah konsistensi tiga hal:** stok atau kuota, status pembayaran, dan status pesanan. Seluruh aturan di dokumen disusun agar ketiganya tidak saling bertentangan: stok ditahan saat pesanan dibuat, dikomit saat pembayaran terverifikasi, dan dilepas saat batal atau kedaluwarsa.
2. **Pembayaran website dan marketplace adalah dua jalur berbeda.** Website memakai payment gateway dan tercatat penuh di sistem. ShopeeFood dan GoFood hanya pengalihan ke platform dan bukan payment gateway.
3. **Menu harian dengan kuota per tanggal** adalah pembeda utama dari toko online biasa dan menjadi pusat model data dan antarmuka.
4. **Harga dan riwayat transaksi terlindungi** oleh snapshot, sehingga laporan masa lalu tidak berubah ketika harga berubah.
5. **Admin Dashboard dirancang bertingkat peran:** Admin untuk operasi harian, Owner untuk keuangan, konfigurasi, dan persetujuan berisiko.

### 13.2 Rekomendasi

1. **Mulai proses PG sekarang**, secara paralel dengan desain, dan isi matriks verifikasi pada bagian 5.9 sebelum menetapkan metode pembayaran final.
2. **Rilis MVP yang ramping dan matang** daripada fitur banyak yang setengah jadi. Promosi, ulasan, dan analitik lanjutan dapat menyusul.
3. **Investasikan pada foto dan konten menu.** Kualitas foto sangat menentukan konversi untuk bisnis makanan.
4. **Siapkan prosedur operasional (SOP) bersama sistem:** siapa mengonfirmasi pesanan, batas waktu konfirmasi, cara menutup menu di marketplace saat kuota habis, dan penanganan pembayaran terlambat.
5. **Lakukan soft launch** ke pelanggan terpilih untuk menangkap masalah nyata sebelum pembukaan umum.
6. **Pantau metrik sejak hari pertama:** jumlah pesanan, nilai rata-rata pesanan, tingkat checkout selesai, pembayaran gagal dan kedaluwarsa, produk laris, dan keterlambatan pengiriman.
7. **Tinjau aspek hukum dan pajak** (pelindungan data pribadi, kebijakan pembatalan dan refund, kewajiban perpajakan usaha) dengan pihak yang kompeten.
8. **Bangun dengan arsitektur terpisah** (frontend, API, database) dan konfigurasi dinamis (metode bayar, zona, slot) agar perubahan kebijakan tidak memerlukan perubahan kode besar.

### 13.3 Daftar Keputusan Usaha yang Harus Dijawab Pemilik

Setiap butir berikut sudah diberi nilai usulan di dokumen. Konfirmasi atau ubah sebelum tahap pengembangan.

| No | Keputusan | Usulan dalam dokumen | Bagian terkait |
| --- | --- | --- | --- |
| 1 | Checkout tanpa akun (guest) | Diizinkan dengan nomor WhatsApp wajib | 3.1 |
| 2 | Batas waktu bayar | QRIS 30 menit, VA 60 menit | 5.9 |
| 3 | Lead time pesanan | 3 jam (menu siap), 24 jam (pre-order) | 5.5 |
| 4 | Pre-order maksimal | 7 hari ke depan | 5.5 |
| 5 | Interval slot dan kapasitas | 30 atau 60 menit, kapasitas diisi admin | 5.5, A12 |
| 6 | Kebijakan pembatalan dan refund | Batal sendiri sebelum Dikonfirmasi; lewat admin setelahnya; tidak dapat setelah Dikirim atau Siap Diambil | 8.4, BR-10 |
| 7 | Biaya PG atau pajak dibebankan ke customer | Ditanggung usaha, harga final | 5.4 |
| 8 | Voucher dapat digabung dengan diskon produk | Dapat, kecuali ditandai tidak dapat digabung | 5.4 |
| 9 | Pesanan Rp0 diizinkan | Perlu diputuskan, diatur oleh BR-19 | 10.1 |
| 10 | Pembayaran di tempat (COD) | Tidak masuk MVP | 1.5, BR-05 |
| 11 | Moderasi ulasan dan batas waktu ulasan | Tampil langsung, dapat disembunyikan; 14 hari | 4.7 |
| 12 | Retensi data dan backup | Sesuai tabel 9.7 | 9.7 |
| 13 | Batas nominal refund yang butuh persetujuan Owner | Ditentukan Owner | 8.4 |
| 14 | Saluran notifikasi | Email dan tautan WhatsApp manual di MVP, otomatis di Phase 2 | 2.4 |

### 13.4 Daftar Verifikasi Pihak Ketiga Sebelum Implementasi

| No | Hal yang diverifikasi | Ke siapa | Bagian terkait |
| --- | --- | --- | --- |
| 1 | Dukungan QRIS, Virtual Account (bank), dan ShopeePay oleh penyedia PG yang dipilih untuk jenis usaha kami | Penyedia PG | 5.9 |
| 2 | Batas waktu kedaluwarsa yang dapat diatur, mekanisme webhook, retry, dan tanda tangan | Penyedia PG | 5.9, 5.10 |
| 3 | API cek status, refund, dan laporan settlement | Penyedia PG | 5.12 |
| 4 | Biaya, jadwal pencairan, dan persyaratan legalitas merchant | Penyedia PG | 5.9 |
| 5 | Ketersediaan deeplink aplikasi ShopeeFood dan GoFood | Platform terkait | 5.9 D |
| 6 | Notifikasi WhatsApp resmi (penyedia dan biaya) | Penyedia WhatsApp Business API | 2.4 |
| 7 | Integrasi kurir pihak ketiga (jika dikehendaki) | Penyedia kurir | 12.4 |
| 8 | Kepatuhan pelindungan data pribadi dan perpajakan | Konsultan hukum atau pajak | 10.4 |

### 13.5 Penutup

Dokumen ini siap dijadikan acuan awal oleh tim frontend, backend, database, dan UI/UX. Langkah berikutnya yang disarankan: (1) pemilik mengonfirmasi 14 keputusan usaha pada bagian 13.3, (2) memulai verifikasi penyedia pembayaran pada bagian 13.4, lalu (3) tim desain menyusun wireframe dari BAB IV, V, dan XI sementara tim backend menyusun skema dari BAB IX.

---

## BAB V-A: MODUL DELIVERY DAN KURIR PIHAK KETIGA (ADENDUM)

Bab ini menambahkan modul pengiriman pesanan. Isinya menggantikan pilihan sederhana "Delivery atau Pickup" pada bagian 5.5 dengan empat **metode penerimaan** yang lebih lengkap, serta melengkapi ongkir, status, database, dan aturan bisnis. Bab ini ditulis sebagai adendum agar penomoran BAB I sampai BAB V tidak berubah. Pada BAB VI sampai BAB XIII, seluruh dampaknya wajib diikuti (lihat tabel 5A.12).

### 5A.1 Metode Penerimaan Pesanan

| Kode | Metode | Siapa yang mengantar | Pembayaran ongkir | Status di MVP |
| --- | --- | --- | --- | --- |
| PICKUP | Pickup (Ambil Sendiri) | Customer datang sendiri ke lokasi usaha | Tidak ada (Rp0) | MVP |
| INTERNAL | Kurir Internal | Kurir atau pihak usaha sendiri | Ongkir mengikuti tarif zona atau jarak yang diatur admin | MVP |
| GOSEND | GoSend (Gojek) | Pengemudi Gojek melalui layanan GoSend | Estimasi atau tarif tetap yang ditagih saat checkout | MVP dengan pemesanan manual oleh admin. Integrasi API pada Phase 2 jika terverifikasi |
| SHOPEE\_DELIVERY | Pengiriman Shopee | Layanan logistik Shopee, **hanya jika terverifikasi** | Sesuai hasil verifikasi | **Nonaktif secara bawaan** (feature flag). Aktif hanya setelah lolos verifikasi 5A.2 |

**Prinsip pemisahan layanan (wajib dipahami developer dan admin):**

| Layanan | Jenis | Peran dalam sistem ini |
| --- | --- | --- |
| GoSend | Layanan **kurir** (pengantaran barang) dari Gojek | Metode pengantaran untuk pesanan **website kita**. Pembayaran makanan tetap lewat payment gateway kita |
| GoFood | **Marketplace** pemesanan makanan | Hanya tautan pengalihan (bagian 5.9 huruf D). Bukan metode pengantaran dan bukan payment gateway |
| Pengiriman Shopee | Layanan **kurir/logistik** (jika ada untuk merchant dan pengantaran makanan) | Metode pengantaran hanya jika terverifikasi resmi mendukung |
| ShopeeFood | **Marketplace** pemesanan makanan | Hanya tautan pengalihan. Bukan metode pengantaran |
| Shopee Express | Layanan logistik Shopee untuk paket marketplace Shopee | **Tidak diasumsikan** dapat dipakai untuk pesanan website tanpa dukungan integrasi resmi |

**Aturan keras:** tidak ada kode, tampilan, atau dokumentasi yang menyiratkan bahwa pesanan website dapat diantar oleh armada ShopeeFood, GoFood, atau Shopee Express tanpa bukti dukungan resmi. Ketersediaan GoSend dan layanan Shopee untuk merchant, jenis barang (makanan), area, dan akses API juga **tidak diasumsikan** dan dicatat pada tabel verifikasi berikut.

### 5A.2 Matriks Verifikasi Layanan Kurir Pihak Ketiga

Isi matriks ini sebelum mengaktifkan metode terkait. Hasilnya disimpan sebagai bukti keputusan.

| Item yang harus dipastikan | GoSend | Pengiriman Shopee |
| --- | --- | --- |
| Layanan tersedia untuk merchant dengan jenis usaha kami (makanan siap saji) | **\[VERIFIKASI PIHAK KETIGA\]** | **\[VERIFIKASI PIHAK KETIGA\]** |
| Layanan tersedia di kota dan area operasional kami | **\[VERIFIKASI PIHAK KETIGA\]** | **\[VERIFIKASI PIHAK KETIGA\]** |
| Pesanan berasal dari website pribadi (bukan dari aplikasi marketplace) diperbolehkan | **\[VERIFIKASI PIHAK KETIGA\]** | **\[VERIFIKASI PIHAK KETIGA\]** |
| Tersedia API resmi (tarif, booking, status, pembatalan, tracking) untuk merchant kami | **\[VERIFIKASI PIHAK KETIGA\]** | **\[VERIFIKASI PIHAK KETIGA\]** |
| Syarat akun bisnis, kontrak, dan biaya | **\[VERIFIKASI PIHAK KETIGA\]** | **\[VERIFIKASI PIHAK KETIGA\]** |
| Webhook status pengiriman tersedia dan metode tanda tangannya | **\[VERIFIKASI PIHAK KETIGA\]** | **\[VERIFIKASI PIHAK KETIGA\]** |
| Batas jarak, berat, dimensi, dan jam layanan | **\[VERIFIKASI PIHAK KETIGA\]** | **\[VERIFIKASI PIHAK KETIGA\]** |
| Kebijakan pengantaran makanan (suhu, tumpahan, kompensasi) | **\[VERIFIKASI PIHAK KETIGA\]** | **\[VERIFIKASI PIHAK KETIGA\]** |
| Mode sandbox untuk uji | **\[VERIFIKASI PIHAK KETIGA\]** | **\[VERIFIKASI PIHAK KETIGA\]** |

**Keputusan berdasarkan hasil verifikasi:**

| Hasil | Mode integrasi (`integration_mode`) | Dampak |
| --- | --- | --- |
| API resmi tersedia dan lolos uji sandbox | `API` | Tarif, booking, status, dan tracking otomatis |
| API tidak tersedia, layanan dapat dipakai lewat aplikasi atau akun merchant | `MANUAL` | Admin memesan kurir sendiri lalu mencatat data di dashboard (bagian 5A.8) |
| Layanan tidak mendukung kebutuhan kami | `NONE` dan metode dinonaktifkan | Metode tidak tampil di checkout |

Untuk Pengiriman Shopee, bila hasilnya bukan `API` atau `MANUAL` yang sah, metode ini **tidak dibuat tersedia**. Tidak ada pengganti diam-diam dengan layanan lain.

### 5A.3 Fitur Customer: Memilih Metode Penerimaan

Pada checkout, bagian "Jenis layanan" (5.5 butir 2 dan 3) diganti oleh langkah **Metode Penerimaan**.

```mermaid
flowchart TD
    A[Customer buka checkout] --> B[Pilih metode penerimaan]
    B --> C{Pickup?}
    C -- Ya --> D[Tampil alamat toko, jam ambil, pilih slot]
    D --> Z[Lanjut ringkasan dan pembayaran]
    C -- Tidak --> E[Isi atau pilih alamat tujuan]
    E --> F{Alamat dalam area layanan?}
    F -- Tidak --> G[Metode tidak tersedia, sarankan Pickup atau alamat lain]
    G --> B
    F -- Ya --> H[Sistem menghitung metode yang memenuhi syarat]
    H --> I[Tampil kartu metode: Kurir Internal, GoSend, Shopee jika aktif]
    I --> J[Customer pilih satu metode]
    J --> K[Tampil estimasi ongkir dan estimasi waktu]
    K --> L[Customer isi catatan kurir dan jadwal]
    L --> Z
```

**Kartu metode yang tampil** (hanya metode yang aktif dan memenuhi syarat untuk alamat, jadwal, dan keranjang ini):

| Elemen kartu | Isi |
| --- | --- |
| Nama dan logo | Pickup, Kurir Internal, GoSend, Pengiriman Shopee |
| Biaya | Ongkir (berlabel "Estimasi" bila belum pasti) |
| Estimasi waktu | Rentang waktu tiba, bergantung jadwal masak dan jarak |
| Keterangan | Misalnya "Diantar kurir toko" atau "Dipesan ke kurir GoSend saat makanan siap" |
| Status | Tersedia, atau tidak tersedia disertai alasan (di luar area, di luar jam, melebihi jarak maksimal, jadwal terlalu cepat, pesanan terlalu besar) |

Metode yang tidak memenuhi syarat tetap ditampilkan redup dengan alasannya, agar customer paham dan tidak mengira sistem rusak.

**Informasi alamat tujuan:**

| Field | Wajib | Validasi |
| --- | --- | --- |
| Nama penerima | Ya | 2 sampai 60 karakter |
| Nomor telepon penerima | Ya | Format Indonesia, dinormalkan ke 62..., dapat dihubungi kurir |
| Alamat lengkap (jalan, nomor, RT/RW, blok) | Ya | 10 sampai 250 karakter |
| Kecamatan dan kelurahan | Ya | Dipilih dari daftar area layanan (menentukan zona) |
| Kota dan kode pos | Ya (kode pos disarankan) | Konsisten dengan kecamatan |
| Titik peta (latitude dan longitude) | Disarankan. **Wajib** bila metode memakai tarif jarak atau API kurir | Titik harus berada dalam area layanan; geocoding memakai layanan peta **\[VERIFIKASI PIHAK KETIGA\]**, cadangan: pin manual atau tautan lokasi |
| Patokan | Tidak | Maks 100 karakter |
| Catatan kurir | Tidak | Maks 200 karakter, teks biasa |
| Simpan alamat ini | Tidak | Hanya untuk customer login |

**Penerima berbeda dari pemesan.** Customer dapat memilih "Kirim untuk orang lain". Nama dan nomor penerima disimpan terpisah dari data pemesan, dan hanya nomor penerima yang diberikan ke kurir.

**Catatan kurir** dipakai untuk hal praktis, misalnya "Titip ke satpam lobi", "Pagar hijau, bel rusak, telepon saja", atau "Jangan dibalik, ada kuah". Catatan diteruskan ke kurir internal di aplikasi kurir atau halaman tugas, dan ke GoSend atau Shopee bila API mendukung kolom catatan. Pada mode `MANUAL`, admin menyalin catatan itu ke aplikasi kurir.

**Jadwal pengantaran.** Menggunakan aturan jadwal 5.5, dengan tambahan: metode pihak ketiga hanya menawarkan slot dalam jam layanan penyedia, dan sistem menambahkan **waktu persiapan** (waktu masak) sebelum waktu jemput kurir.

### 5A.4 Estimasi Ongkir dan Biaya Pengiriman

Ongkir dihitung **di server**, bukan di browser. Ada empat model, diatur per metode oleh admin:

| Model (`fee_mode`) | Cara kerja | Dipakai oleh |
| --- | --- | --- |
| FREE | Rp0 | Pickup |
| ZONE | Tarif per zona (Zona A, B, C berdasarkan kecamatan) | Kurir Internal, GoSend mode `MANUAL` (tarif estimasi) |
| DISTANCE\_TIER | Tarif per rentang jarak dari titik toko, misalnya 0 sampai 3 km, 3 sampai 6 km | Kurir Internal, GoSend mode `MANUAL` |
| PROVIDER\_QUOTE | Tarif dari API penyedia untuk asal dan tujuan tertentu | GoSend atau Shopee mode `API` saja |

**Aturan estimasi dan tarif final (penting untuk konsistensi):**

1. **Mode `API`:** sistem meminta penawaran tarif (*quote*) ke penyedia saat customer memilih metode. Tarif dikunci untuk waktu terbatas (`valid_until`, mengikuti batas dari penyedia). Jika customer melanjutkan ke pembayaran sebelum quote kedaluwarsa, nilai itu menjadi **ongkir yang dibebankan** pada pesanan. Jika kedaluwarsa, sistem menghitung ulang dan menampilkan perubahan sebelum pesanan dibuat.
2. **Mode `MANUAL`:** tarif memakai tabel estimasi buatan admin. Nilai ini ditagihkan sebagai **ongkir tetap** dan diberi label "Ongkir" tanpa janji harga aktual. Selisih antara ongkir ditagih dan biaya kurir sebenarnya adalah urusan usaha (untung atau rugi) dan dicatat di `actual_courier_cost` untuk evaluasi tarif.
3. Setelah pembayaran berhasil, **ongkir pesanan tidak berubah**, apa pun biaya aktual kurir. Jika usaha ingin menagih selisih, itu dilakukan lewat tautan pembayaran tambahan oleh admin dan dicatat sebagai transaksi terpisah **\[KEPUTUSAN USAHA\]**. Usulan MVP: tidak menagih selisih.
4. Tarif dapat ditambah komponen: biaya minimum, tambahan jam sibuk atau cuaca (opsional), dan potongan gratis ongkir (ambang belanja atau voucher).

**Rumus total transaksi (menggantikan langkah 5 sampai 7 pada bagian 5.4):**

`Total bayar = Subtotal - Diskon voucher + Ongkir - Diskon ongkir`

- Ongkir = 0 jika metode PICKUP.
- Diskon ongkir (voucher gratis ongkir atau gratis ongkir ambang belanja) tidak boleh melebihi ongkir.
- Total tidak boleh negatif.

**Simulasi.** Keranjang Bu Rina tetap sama (subtotal Rp166.000, voucher `HEMAT10` diskon Rp15.000). Tarif di bawah adalah **contoh ilustrasi**, bukan tarif resmi penyedia.

| Metode | Ongkir | Diskon ongkir | Diskon voucher | Total bayar |
| --- | --- | --- | --- | --- |
| Pickup | Rp0 | Rp0 | Rp15.000 | 166.000 - 15.000 + 0 = **Rp151.000** |
| Kurir Internal, Zona B | Rp12.000 | Rp0 | Rp15.000 | 166.000 - 15.000 + 12.000 = **Rp163.000** |
| GoSend (estimasi tarif jarak 5 km) | Rp18.000 | Rp0 | Rp15.000 | 166.000 - 15.000 + 18.000 = **Rp169.000** |
| GoSend dengan voucher gratis ongkir maks Rp10.000 (tanpa `HEMAT10`, satu voucher per pesanan) | Rp18.000 | Rp10.000 | Rp0 | 166.000 - 0 + 18.000 - 10.000 = **Rp174.000** |

Perhatikan baris terakhir: dua voucher tidak digabung, sesuai aturan 5.4, sehingga customer memilih voucher yang paling menguntungkan. Sistem dapat menampilkan saran "voucher terbaik" (Phase 2).

### 5A.5 Aturan Ketersediaan Metode

| Syarat | Pickup | Kurir Internal | GoSend | Pengiriman Shopee |
| --- | --- | --- | --- | --- |
| Metode aktif oleh admin | Ya | Ya | Ya | Ya, dan lolos verifikasi 5A.2 |
| Alamat dalam area layanan metode tersebut | Tidak berlaku | Ya | Ya | Ya |
| Jarak maksimal | Tidak berlaku | Diatur admin | Diatur admin dan mengikuti batas penyedia | Mengikuti penyedia |
| Jam layanan | Jam operasional toko | Jam kurir internal | Jam operasional toko dan penyedia | Jam operasional toko dan penyedia |
| Ukuran atau jumlah pesanan | Bebas | Batas muatan kurir | Batas muatan penyedia | Batas penyedia |
| Minimum belanja | Opsional | Opsional | Opsional | Opsional |
| Kapasitas pengantaran per slot | Tidak berlaku | Jumlah kurir aktif × pesanan per jam | Batas admin | Batas admin |

### 5A.6 Pickup: Penanganan Khusus

- Tidak ada alamat tujuan dan tidak ada ongkir. Customer memilih slot ambil dalam jam operasional.
- Saat pembayaran berhasil, sistem membuat **kode pickup** (4 sampai 6 karakter) yang tampil di halaman pesanan dan notifikasi.
- Status SIAP\_DIAMBIL ditetapkan admin. Pada serah terima, admin memeriksa kode lalu menandai SELESAI.
- Pesanan pickup yang tidak diambil melebihi batas waktu (usulan 2 jam setelah slot berakhir **\[KEPUTUSAN USAHA\]**) ditandai TIDAK\_DIAMBIL. Tidak ada refund otomatis, mengikuti kebijakan usaha.

### 5A.7 Alur Integrasi Pengiriman Pihak Ketiga (Mode API)

Alur ini **hanya berlaku bila verifikasi 5A.2 menyatakan API resmi tersedia**. Nama endpoint dan format data mengikuti dokumentasi penyedia dan tidak diasumsikan di dokumen ini.

```mermaid
sequenceDiagram
    participant C as Customer
    participant B as Backend
    participant P as API Penyedia Kurir
    participant A as Admin Dashboard
    participant DB as Database
    C->>B: Pilih metode kurir + alamat
    B->>P: Minta tarif (asal toko, tujuan, jadwal)
    P-->>B: Quote tarif + masa berlaku
    B-->>C: Tampil estimasi ongkir
    C->>B: Buat pesanan dan bayar
    B->>DB: Simpan delivery (UNASSIGNED) dan ongkir
    Note over B: Pembayaran berhasil, dapur mulai memasak
    B->>B: Scheduler hitung waktu pesan kurir
    B->>P: Booking kurir (referensi pesanan)
    P-->>B: Nomor referensi booking
    B->>DB: Status COURIER_REQUESTED + simpan referensi
    P->>B: Webhook: kurir ditemukan, jemput, dalam perjalanan, selesai
    B->>B: Verifikasi signature, cek idempoten
    B->>DB: Update status + riwayat
    B-->>C: Notifikasi dan link tracking
    B-->>A: Notifikasi bila gagal atau tidak ada kurir
```

| Tahap | Spesifikasi |
| --- | --- |
| 1. Perhitungan tarif | Dijalankan saat customer memilih metode dan setiap alamat atau jadwal berubah. Hasil disimpan sebagai `delivery_quotes` dengan masa berlaku. Jika API gagal, metode ditampilkan "Tarif tidak dapat dihitung sekarang" dan customer dapat memilih metode lain. Tidak boleh menampilkan angka karangan |
| 2. Pemesanan kurir | Dipicu otomatis setelah pembayaran berhasil, pada waktu `scheduled_pickup_at` dikurangi jeda pemesanan (usulan 15 sampai 20 menit sebelum makanan siap **\[KEPUTUSAN USAHA\]**), atau manual oleh admin lewat tombol Pesan Kurir. Permintaan memakai idempotency key (nomor pengiriman) agar tidak terjadi dua booking untuk satu pesanan |
| 3. Pembaruan status | Utama lewat webhook penyedia (diverifikasi signature). Cadangan: polling status berkala untuk pengiriman aktif |
| 4. Tracking | Customer melihat status dan, bila disediakan penyedia, tautan atau data posisi kurir. Bila penyedia tidak menyediakan, tampil status tahap saja |
| 5. Pembatalan | Dipicu admin atau pembatalan pesanan sebelum kurir menjemput, mengikuti kebijakan pembatalan penyedia (biaya pembatalan bisa berlaku) **\[VERIFIKASI PIHAK KETIGA\]** |
| 6. Kegagalan | Tidak ada kurir dalam batas waktu, atau kurir membatalkan: status kembali UNASSIGNED, admin menerima peringatan, dan dapat mencoba ulang, beralih ke kurir internal, atau menghubungi customer |
| 7. Pencatatan | Semua permintaan dan webhook dicatat di `delivery_status_history` dan log integrasi (payload ringkas, tanpa data sensitif berlebih) |

### 5A.8 Alur Pemesanan Kurir Manual oleh Admin (Mode MANUAL)

Dipakai bila API belum tersedia atau tidak terverifikasi. Ini adalah **jalur standar MVP** untuk GoSend.

```mermaid
flowchart TD
    A[Pembayaran berhasil, pesanan DIKONFIRMASI] --> B[Delivery masuk antrean Belum Ada Kurir]
    B --> C[Notifikasi ke admin sesuai waktu jemput]
    C --> D[Admin buka detail pengiriman]
    D --> E[Admin salin alamat, telepon, catatan kurir dari dashboard]
    E --> F[Admin pesan kurir di aplikasi penyedia secara manual]
    F --> G{Kurir berhasil dipesan?}
    G -- Tidak --> H{Coba ulang atau ganti?}
    H -- Coba ulang --> F
    H -- Kurir internal --> I[Ubah metode ke INTERNAL, tetapkan kurir]
    H -- Batal --> J[Hubungi customer, proses sesuai kebijakan pembatalan]
    G -- Ya --> K[Admin input nomor referensi, nama kurir, telepon, plat, link tracking, biaya aktual]
    K --> L[Status COURIER_ASSIGNED]
    L --> M[Admin perbarui status: Dijemput, Dalam Pengiriman, Selesai]
    M --> N[Customer melihat pembaruan di Order Tracking]
```

**Aturan mode manual:**

1. Admin wajib mengisi minimal: nomor referensi booking dan nama kurir sebelum status dapat menjadi COURIER\_ASSIGNED.
2. Pembaruan status oleh admin tercatat dengan nama admin dan waktu.
3. Antrean "Belum Ada Kurir" menampilkan penghitung waktu. Jika waktu jemput tinggal kurang dari ambang (usulan 20 menit) dan belum ada kurir, baris berwarna peringatan.
4. Ongkir ke customer tidak berubah (aturan 5A.4 butir 2 dan 3).

### 5A.9 Status Pengiriman dan Hubungannya dengan Status Pesanan

```mermaid
stateDiagram-v2
    [*] --> UNASSIGNED
    UNASSIGNED --> COURIER_REQUESTED: Pesan kurir (API atau manual)
    COURIER_REQUESTED --> COURIER_ASSIGNED: Kurir ditemukan
    COURIER_REQUESTED --> UNASSIGNED: Tidak ada kurir atau ditolak
    COURIER_ASSIGNED --> UNASSIGNED: Kurir membatalkan
    COURIER_ASSIGNED --> AT_PICKUP: Kurir tiba di toko
    AT_PICKUP --> PICKED_UP: Pesanan diserahkan ke kurir
    PICKED_UP --> ON_DELIVERY: Dalam perjalanan
    ON_DELIVERY --> DELIVERED: Diterima
    ON_DELIVERY --> FAILED: Penerima tidak dapat dihubungi atau alamat salah
    FAILED --> RETURNED: Pesanan kembali ke toko
    UNASSIGNED --> CANCELLED: Pesanan dibatalkan
    COURIER_ASSIGNED --> CANCELLED: Dibatalkan sebelum jemput
    DELIVERED --> [*]
    RETURNED --> [*]
    CANCELLED --> [*]
```

Status **pengiriman** tidak menggantikan status **pesanan**. Keduanya sinkron lewat aturan berikut:

| Kejadian pengiriman | Status pesanan menjadi |
| --- | --- |
| Delivery dibuat setelah pembayaran berhasil | DIKONFIRMASI atau DIPROSES (sesuai alur dapur) |
| PICKED\_UP | DIKIRIM |
| DELIVERED | SELESAI |
| FAILED atau RETURNED | Tetap DIKIRIM sampai admin memutuskan (kirim ulang, refund, atau tutup). Tidak otomatis SELESAI |
| CANCELLED sebelum jemput | Ditangani admin: cari kurir lain atau batalkan pesanan |
| Pickup: pesanan diserahkan | SIAP\_DIAMBIL lalu SELESAI |

Label customer untuk status pengiriman: Mencari kurir (UNASSIGNED atau COURIER\_REQUESTED), Kurir ditugaskan (COURIER\_ASSIGNED), Kurir menuju toko (AT\_PICKUP), Dalam pengiriman (PICKED\_UP, ON\_DELIVERY), Terkirim (DELIVERED), Pengiriman bermasalah (FAILED).

### 5A.10 Admin Dashboard: Delivery Management (Diperluas)

Modul ini menggantikan deskripsi Delivery Management singkat pada BAB VI nomor 12 (diperinci penuh di BAB VI).

| Submodul | Fungsi dan isi | Hak akses |
| --- | --- | --- |
| 1. Konfigurasi metode | Aktif atau nonaktif tiap metode, mode integrasi (`API`, `MANUAL`, `NONE`), model ongkir, jam layanan, jarak dan muatan maksimal, urutan tampil, teks bantuan untuk customer | Owner ubah, Admin lihat |
| 2. Pengaturan ongkir | Tabel zona, tarif jarak, tarif minimum, ambang gratis ongkir, tambahan jam sibuk atau cuaca, simulasi hitung ongkir dari alamat contoh | Owner ubah, Admin lihat atau ubah terbatas |
| 3. Area layanan | Daftar kecamatan dan kelurahan, penetapan zona, status aktif, jarak maksimal per metode | Admin dan Owner |
| 4. Informasi kurir | Data kurir internal (nama, telepon, kendaraan, plat, status aktif, jam kerja) dan data kurir pihak ketiga yang tercatat pada pengiriman (nama, telepon, plat dari penyedia) | Admin dan Owner |
| 5. Pesanan belum memiliki kurir | Antrean pengiriman berstatus UNASSIGNED dengan waktu jemput, alamat ringkas, metode, penghitung mundur, aksi: Tugaskan kurir internal, Pesan kurir (API), Catat pesanan manual, Ubah metode | Admin dan Owner |
| 6. Detail pengiriman | Alamat tujuan, penerima, catatan kurir, metode, ongkir ditagih, estimasi, biaya aktual, nomor referensi, tautan tracking, kurir, foto bukti (opsional), riwayat status | Admin dan Owner |
| 7. Pembaruan status | Mengubah status mengikuti state machine 5A.9. Transisi tidak sah ditolak. Perubahan wajib mencatat alasan pada kasus FAILED, CANCELLED, dan koreksi | Admin dan Owner |
| 8. Riwayat pengiriman | Daftar semua pengiriman dengan filter tanggal, metode, kurir, status, wilayah. Ekspor CSV. Menampilkan durasi dan selisih ongkir ditagih dengan biaya aktual | Admin lihat, Owner lengkap |
| 9. Integrasi kurir | Kredensial API (hanya Owner, disimpan terenkripsi di server), uji koneksi, URL webhook, log permintaan, status kesehatan integrasi | Owner |
| 10. Cetak dan bukti | Label pengiriman (nama penerima, alamat, catatan, nomor pesanan), ringkasan tugas kurir internal | Admin dan Owner |

**Hubungan dengan modul lain:**

| Modul | Hubungan |
| --- | --- |
| Order Management | Tiap pesanan memiliki satu pengiriman (termasuk Pickup). Perubahan status pengiriman memicu pembaruan status pesanan sesuai 5A.9 |
| Payment Management | Ongkir menjadi bagian total pembayaran. Refund ongkir mengikuti kebijakan pembatalan |
| Promotion Management | Voucher gratis ongkir mengacu ke metode dan ongkir |
| Customer Management | Alamat tersimpan dan riwayat pengiriman per customer |
| Sales Analytics | Laporan pendapatan ongkir, biaya aktual kurir, jumlah pengiriman per metode, rata-rata waktu pengiriman, tingkat kegagalan |
| Settings | Lokasi toko (titik asal), jam operasional, waktu persiapan |

**Skenario.** Pesanan `DR-261128-0042` memakai GoSend mode manual, jadwal 11.00 sampai 12.00. Pukul 10.25 pesanan muncul di antrean Belum Ada Kurir dengan penanda kuning. Admin memesan GoSend di aplikasi, lalu mengisi referensi, nama pengemudi, telepon, plat, dan biaya aktual Rp16.000. Customer melihat "Kurir ditugaskan". Pukul 10.50 admin menekan Dijemput, pesanan menjadi DIKIRIM. Setelah terkirim, admin menekan Selesai. Selisih ongkir (ditagih Rp18.000, biaya aktual Rp16.000) muncul di laporan.

### 5A.11 Entitas Database Tambahan dan ERD

**Entitas baru:**

| Tabel | Fungsi | Atribut penting | Kunci |
| --- | --- | --- | --- |
| `delivery_methods` | Katalog metode penerimaan dan konfigurasinya | id, code (PICKUP, INTERNAL, GOSEND, SHOPEE\_DELIVERY), name, provider\_type (SELF, INTERNAL, THIRD\_PARTY), provider\_name, integration\_mode (NONE, MANUAL, API), fee\_mode (FREE, ZONE, DISTANCE\_TIER, PROVIDER\_QUOTE), is\_active, requires\_coordinates, max\_distance\_km, max\_items, service\_hours (JSON), sort\_order, customer\_note | PK id. Unik code |
| `delivery_fee_rules` | Aturan tarif per metode | id, delivery\_method\_id, rule\_type (ZONE, DISTANCE\_TIER, MINIMUM, FREE\_THRESHOLD, SURCHARGE), zone\_name, min\_km, max\_km, fee, free\_above\_subtotal, valid\_from, valid\_to, is\_active | PK id. FK delivery\_method\_id |
| `service_areas` | Wilayah layanan dan zona | id, kecamatan, kelurahan, city, zone\_name, is\_active | PK id |
| `couriers` (Courier Information) | Data kurir internal dan referensi kurir pihak ketiga | id, courier\_type (INTERNAL, THIRD\_PARTY), name, phone, vehicle\_type, plate\_number, is\_active, user\_id (nullable) | PK id. FK user\_id |
| `delivery_addresses` | Snapshot alamat tujuan per pesanan | id, order\_id, source\_address\_id (nullable), recipient\_name, recipient\_phone, address\_line, kelurahan, kecamatan, city, province, postal\_code, latitude, longitude, landmark, courier\_note | PK id. FK order\_id (unik), FK source\_address\_id |
| `deliveries` | Satu pengiriman per pesanan | id, order\_id, delivery\_method\_id, method\_code\_snapshot, delivery\_address\_id (null untuk pickup), booking\_mode (API, MANUAL, INTERNAL, NONE), fee\_charged, fee\_discount, fee\_estimate, actual\_courier\_cost, provider\_booking\_ref, tracking\_url, courier\_id (nullable), courier\_name\_snapshot, courier\_phone\_snapshot, plate\_snapshot, pickup\_code, status, scheduled\_pickup\_at, requested\_at, assigned\_at, picked\_up\_at, delivered\_at, failure\_reason, proof\_photo\_url | PK id. FK order\_id (unik), delivery\_method\_id, delivery\_address\_id, courier\_id |
| `delivery_status_history` | Riwayat setiap perubahan status (hanya tambah) | id, delivery\_id, from\_status, to\_status, source (WEBHOOK, ADMIN, SYSTEM, POLLING), changed\_by (user\_id nullable), note, external\_event\_id (untuk idempotensi), raw\_payload\_ref, created\_at | PK id. FK delivery\_id, changed\_by. Unik (delivery\_id, external\_event\_id) bila ada |
| `delivery_quotes` (opsional) | Penawaran tarif dari penyedia yang dikunci sementara | id, cart\_id atau checkout\_session, delivery\_method\_id, destination\_hash, fee, provider\_quote\_id, valid\_until, created\_at | PK id. FK delivery\_method\_id |

**Relasi:**

```mermaid
erDiagram
    ORDERS ||--|| DELIVERIES : memiliki
    DELIVERY_METHODS ||--o{ DELIVERIES : dipakai_oleh
    DELIVERY_METHODS ||--o{ DELIVERY_FEE_RULES : memiliki
    ORDERS ||--o| DELIVERY_ADDRESSES : tujuan
    DELIVERIES }o--|| DELIVERY_ADDRESSES : ke
    ADDRESSES ||--o{ DELIVERY_ADDRESSES : sumber_snapshot
    COURIERS ||--o{ DELIVERIES : ditugaskan
    DELIVERIES ||--o{ DELIVERY_STATUS_HISTORY : riwayat
    USERS ||--o{ DELIVERY_STATUS_HISTORY : mengubah
    DELIVERY_METHODS ||--o{ DELIVERY_QUOTES : penawaran
    SERVICE_AREAS }o--o{ DELIVERY_FEE_RULES : zona_dipakai_di
```

| Relasi | Jenis | Catatan |
| --- | --- | --- |
| orders ke deliveries | One-to-one | Setiap pesanan punya tepat satu pengiriman (Pickup memakai record dengan alamat kosong) |
| delivery\_methods ke deliveries | One-to-many | Metode direferensikan, tetapi data penting di-*snapshot* |
| deliveries ke delivery\_status\_history | One-to-many | Riwayat tidak pernah diubah |
| couriers ke deliveries | One-to-many | Kurir bisa nol (belum ditugaskan) |
| addresses ke delivery\_addresses | One-to-many | Alamat tersimpan customer menjadi sumber, tetapi `delivery_addresses` adalah salinan beku per pesanan |
| service\_areas ke delivery\_fee\_rules | Many-to-many (via kolom zone\_name atau tabel penghubung) | Zona yang sama dapat dipakai beberapa metode dengan tarif berbeda |

**Pencegahan duplikasi dan riwayat:** Alamat dan kurir pada pesanan disimpan sebagai snapshot (`delivery_addresses`, `*_snapshot` di `deliveries`) sehingga perubahan alamat tersimpan atau data kurir tidak mengubah riwayat. Tabel `Delivery Settings` pada BAB IX digantikan oleh `delivery_methods`, `delivery_fee_rules`, dan `service_areas`.

### 5A.12 Business Rules Pengiriman

| Kode | Aturan |
| --- | --- |
| BR-D01 | Setiap pesanan wajib memiliki tepat satu metode penerimaan, dipilih saat checkout |
| BR-D02 | Metode hanya tampil jika aktif, memenuhi syarat area, jam, jarak, dan muatan (5A.5) |
| BR-D03 | Pengiriman Shopee tidak boleh diaktifkan sebelum verifikasi 5A.2 selesai dan dicatat. Tidak ada layanan pengganti otomatis |
| BR-D04 | GoSend (kurir) dan GoFood (marketplace) diperlakukan sebagai dua hal berbeda. Tautan GoFood tidak pernah membuat pengiriman |
| BR-D05 | ShopeeFood dan Shopee Express tidak dipakai sebagai pengantar pesanan website tanpa dukungan integrasi resmi yang terverifikasi |
| BR-D06 | Alamat tujuan, nama penerima, dan nomor telepon penerima wajib untuk metode selain Pickup. Koordinat wajib bila metode memakai tarif jarak atau API |
| BR-D07 | Ongkir dihitung di server. Nilai dari browser diabaikan |
| BR-D08 | Tarif penyedia (mode API) hanya berlaku selama `valid_until`. Setelah kedaluwarsa, tarif dihitung ulang sebelum pesanan dibuat |
| BR-D09 | Setelah pembayaran berhasil, ongkir pesanan tidak berubah. Selisih biaya aktual kurir dicatat, bukan ditagihkan otomatis |
| BR-D10 | Pickup memiliki ongkir Rp0 dan kode pickup. Pesanan diserahkan hanya setelah kode dicocokkan |
| BR-D11 | Pemesanan kurir dilakukan setelah pembayaran terverifikasi, bukan sebelumnya |
| BR-D12 | Satu pengiriman hanya boleh memiliki satu booking kurir aktif. Booking ulang wajib membatalkan atau menandai booking lama gagal |
| BR-D13 | Status pengiriman hanya berubah melalui transisi sah (5A.9). Pembaruan webhook diproses idempoten |
| BR-D14 | Status gagal, batal, atau koreksi wajib memiliki alasan dan tercatat di riwayat dengan pelaku |
| BR-D15 | Pesanan menjadi DIKIRIM hanya setelah PICKED\_UP, dan SELESAI hanya setelah DELIVERED (atau serah terima Pickup) |
| BR-D16 | Pengiriman FAILED atau RETURNED tidak otomatis menyelesaikan pesanan. Admin memutuskan kirim ulang, refund, atau tutup sesuai kebijakan usaha |
| BR-D17 | Pada mode MANUAL, status COURIER\_ASSIGNED memerlukan nomor referensi dan nama kurir |
| BR-D18 | Pesanan tanpa kurir mendekati waktu jemput harus muncul sebagai peringatan di antrean admin |
| BR-D19 | Perubahan alamat setelah pembayaran hanya boleh sebelum kurir dipesan, oleh admin atas permintaan customer, dan menghitung ulang ongkir. Jika ongkir naik, selisih mengikuti kebijakan usaha. Setelah kurir dijemput, alamat tidak dapat diubah |
| BR-D20 | Perubahan tarif atau metode tidak memengaruhi pesanan yang sudah dibuat (snapshot) |
| BR-D21 | Kredensial API kurir hanya dapat dilihat dan diubah Owner dan tidak pernah dikirim ke frontend |
| BR-D22 | Pembatalan pesanan setelah kurir dipesan memicu pembatalan booking. Biaya pembatalan penyedia dicatat sebagai biaya usaha |

### 5A.13 Dampak Adendum pada Bab Lain

| Bagian | Perubahan yang wajib diikuti |
| --- | --- |
| 3.2 Matriks hak akses | Tambah baris: Delivery Management (konfigurasi dan integrasi: Owner U, Admin R), antrean kurir dan status pengiriman (Admin dan Owner U), kredensial integrasi (Owner saja) |
| 4.5 Order Tracking | Tambah label status pengiriman (5A.9), tautan tracking, data kurir (nama dan nomor pengantar) bila tersedia, dan kode pickup |
| 5.4 Perhitungan | Langkah ongkir dan total mengikuti 5A.4 |
| 5.5 Checkout | Butir "Jenis layanan" dan "Alamat" digantikan alur Metode Penerimaan 5A.3 |
| 5.13 Konsistensi | Tambah kolom status pengiriman pada tabel ringkasan |
| BAB VI nomor 12 | Delivery Management mengikuti 5A.10 |
| BAB VII dan VIII | Tambah diagram alur pemilihan metode, booking kurir (API dan manual), dan state machine pengiriman (5A.3, 5A.7 sampai 5A.9) |
| BAB IX | Tambah entitas dan relasi 5A.11 |
| BAB X | Gabungkan BR-D01 sampai BR-D22 ke daftar aturan bisnis dan keamanan |
| BAB XI | Tambah komponen UI kartu metode pengiriman, antrean Belum Ada Kurir, dan timeline pengiriman |
| BAB XII | MVP: Pickup, Kurir Internal, GoSend manual. Phase 2: tarif jarak otomatis, GoSend API (jika terverifikasi), Pengiriman Shopee (jika terverifikasi). Phase 3: tracking real-time, penugasan kurir otomatis, optimasi rute |

---

## BAB V-B: AUDIT KONSISTENSI, REFERENSI POLA APLIKASI PESAN-ANTAR, DAN PENYEMPURNAAN SISTEM

Bab ini dibuat sebelum tahap build. Isinya tiga hal: (1) hasil audit seluruh bab sebelumnya beserta perbaikannya, (2) pola interaksi yang sudah dikenal pengguna dari aplikasi pesan-antar makanan populer, dan (3) arsitektur yang ringan, mudah diskalakan, dan ramah pengguna. Bila ada perbedaan antara bab ini dan bab sebelumnya, **bab ini yang berlaku**.

**Catatan tentang referensi.** Dokumen ini hanya mengadopsi *kebiasaan interaksi umum* yang sudah akrab bagi pengguna aplikasi seperti GoFood, GrabFood, dan ShopeeFood. Dokumen tidak menyalin desain, merek, aset, atau fitur internal mereka, dan tidak mengklaim bagaimana sistem internal mereka bekerja. Desain visual tetap mengikuti identitas Soft Pink dan Cream milik usaha sendiri.

### 5B.1 Hasil Audit Konsistensi dan Perbaikan

| No | Temuan | Risiko jika dibiarkan | Perbaikan yang berlaku |
| --- | --- | --- | --- |
| 1 | Daftar status pesanan berbeda antar bagian (4.5, 5.13, 5A.6, 5A.9). Status TIDAK\_DIAMBIL dan DIKIRIM belum seragam | Developer membuat enum yang berbeda, tampilan customer salah | Satu state machine tunggal di BAB VII bagian 7.1. Seluruh label dan enum mengacu ke sana |
| 2 | Bagian 5.5 masih menyebut "Delivery atau Pickup", sedangkan 5A memakai empat metode | Alur checkout ganda | 5A.3 menggantikan 5.5 butir 2 dan 3 sepenuhnya |
| 3 | Ketersediaan produk punya dua sumber: stok produk dan kuota menu harian | Stok bisa tidak sinkron atau terhitung ganda | Model ketersediaan terpadu 5B.5: satu tabel `inventory` per produk per tanggal sebagai satu-satunya sumber kebenaran |
| 4 | Nomor aturan bisnis (BR-05, BR-11, BR-19) dirujuk di BAB V sebelum didefinisikan | Rujukan salah | BAB X mendefinisikan BR-01 sampai BR-30 dengan nomor yang sesuai rujukan |
| 5 | Keranjang berisi beberapa tanggal layanan membingungkan customer | Customer bingung, checkout gagal | Keranjang menampilkan grup per tanggal dengan tombol "Checkout tanggal ini". Pesan beda tanggal otomatis menjadi pesanan terpisah, ongkir dihitung per pesanan |
| 6 | Masa berlaku Virtual Account 24 jam menahan stok terlalu lama | Menu laris habis oleh pesanan yang tidak dibayar | Batas bayar standar 30 menit untuk QRIS dan 60 menit untuk VA, bisa diatur Owner dalam batas yang diizinkan PG |
| 7 | Pesanan bernilai Rp0 (voucher menutup seluruh total) tidak ada alurnya | Error di payment gateway | BR-19: pesanan Rp0 melewati PG, langsung berstatus pembayaran berhasil dengan metode "Tanpa pembayaran" |
| 8 | Satu voucher per pesanan, padahal gratis ongkir dan diskon belanja sering ingin digabung | Customer kesal karena harus memilih | MVP: satu voucher. Phase 2: boleh dua jenis berbeda (satu diskon belanja dan satu gratis ongkir) bila ditandai dapat digabung. Sistem menandai "voucher terbaik" otomatis |
| 9 | Pickup tidak punya data pengiriman | Tabel pengiriman tidak konsisten | Setiap pesanan memiliki satu record `deliveries`, termasuk Pickup |
| 10 | Guest checkout dengan pelacakan nomor pesanan rawan ditebak | Kebocoran data pesanan | Pelacakan guest memakai tautan berisi token acak panjang yang dikirim via WhatsApp, ditambah verifikasi nomor telepon, dan rate limit |
| 11 | Notifikasi WhatsApp otomatis diasumsikan tersedia | Fitur tidak bisa jalan tanpa penyedia resmi | MVP: tautan klik-untuk-chat dan notifikasi email atau halaman status. WhatsApp otomatis menunggu verifikasi penyedia |
| 12 | Rekonsiliasi dan late payment hanya dibahas di pembayaran | Tidak ada halaman kerja untuk admin | Modul Payment Management memuat antrean pengecualian (BAB VI nomor 8) |
| 13 | Admin dapat menghapus menu yang sudah pernah terjual | Riwayat pesanan rusak | Menu yang pernah terjual hanya bisa diarsipkan (soft delete). Riwayat tetap utuh lewat snapshot |
| 14 | Perubahan status oleh dua admin bersamaan | Status tertimpa | Pembaruan status memakai pengecekan versi (*optimistic locking*) dan hanya transisi sah yang diterima |
| 15 | Pembatalan setelah makanan dimasak tidak punya aturan finansial | Sengketa dengan customer | Kebijakan pembatalan bertingkat di BR-09 (tergantung status pesanan) |
| 16 | Tidak ada mekanisme menutup toko sementara | Pesanan masuk saat dapur libur atau penuh | Saklar "Toko Buka/Tutup" dan "Pause pesanan" di Settings, tampil jelas di semua halaman customer |

### 5B.2 Referensi Pola Interaksi Aplikasi Pesan-Antar yang Sudah Dikenal Pengguna

| Pola umum | Alasan efektif | Penerapan di sistem ini | Fase |
| --- | --- | --- | --- |
| Status toko dan jam buka selalu terlihat | Mencegah customer memesan saat tutup | Banner Buka/Tutup, jam hari ini di header, pilihan jadwal berikutnya | MVP |
| Bilah kategori menempel (sticky) di atas daftar menu | Navigasi cepat di layar kecil | Chip kategori sticky pada katalog dan halaman menu hari ini | MVP |
| Tombol tambah langsung di kartu menu yang berubah menjadi stepper jumlah | Memesan tanpa membuka halaman detail | Tombol + pada kartu menjadi - 1 + setelah ditekan, untuk produk tanpa opsi wajib | MVP |
| Bilah keranjang mengambang di bawah layar mobile (jumlah item dan total) | Customer selalu tahu isi dan nilai pesanan | Mini-cart sticky di bawah layar dengan tombol "Lihat Keranjang" | MVP |
| Pencarian dengan riwayat dan saran | Menemukan menu cepat | Pencarian dengan riwayat terakhir, saran saat mengetik di Phase 2 | MVP (dasar) |
| Label promo, baru, terlaris pada kartu | Mengarahkan perhatian ke menu penting | Label Baru, Best Seller, Promo, Habis, Sisa X | MVP |
| Estimasi waktu tiba ditampilkan sebelum bayar | Mengurangi keraguan | Estimasi di kartu metode penerimaan (5A.3) | MVP |
| Daftar voucher yang bisa dipilih dengan alasan jika tidak memenuhi syarat | Mengurangi salah ketik kode | Panel voucher: yang memenuhi syarat di atas, yang belum memenuhi di bawah dengan keterangan "Belanja Rp12.000 lagi" | MVP |
| Rincian harga transparan (subtotal, diskon, ongkir, total) | Kepercayaan | Ringkasan harga dengan baris jelas, tanpa biaya tersembunyi | MVP |
| Pelacakan pesanan bertahap dengan perkiraan waktu | Mengurangi pertanyaan ke admin | Timeline status dengan waktu (4.5 dan 5A.9) | MVP |
| Pesan ulang dari riwayat | Kebiasaan pelanggan tetap | Tombol Pesan Lagi (4.6) | MVP |
| Rating setelah pesanan selesai | Umpan balik kualitas | Review (4.7) | Phase 2 |
| Pilihan metode bayar dalam satu lembar (payment sheet) | Cepat dan jelas | Pilih QRIS, VA, ShopeePay di satu bagian, dengan pengingat batas waktu | MVP |
| Skeleton loading dan gambar bertahap | Terasa cepat di jaringan lambat | Skeleton pada daftar menu, gambar WebP lazy-load | MVP |
| Bantuan cepat | Mengurangi kegagalan di tengah jalan | Tombol Bantuan via WhatsApp di halaman pesanan dan pembayaran | MVP |
| Rekomendasi "sering dipesan bersama" | Menaikkan nilai pesanan | Tampil di keranjang (minuman, tambahan) | Phase 2 |

### 5B.3 Prinsip Desain: Ringan, Scalable, Ramah Pengguna

| Prinsip | Artinya dalam sistem ini |
| --- | --- |
| **Ringan** | Halaman customer mengutamakan teks dan gambar yang dikompres. Tidak memuat pustaka berat tanpa alasan. Mobile-first. Fitur tambahan dimuat hanya saat dibutuhkan (*code splitting*) |
| **Scalable** | Pemisahan tanggung jawab yang jelas, pekerjaan berat dipindah ke antrean, data yang sering dibaca di-cache, kritikal stok dijaga di database dengan transaksi. Dapat tumbuh dari satu dapur ke banyak tanpa menulis ulang |
| **Ramah pengguna** | Maksimal lima langkah dari homepage ke pembayaran, bahasa sederhana, pesan galat menjelaskan solusi, bisa dipakai dengan satu tangan di ponsel, checkout tamu tanpa wajib daftar |
| **Tangguh** | Semua operasi uang dan stok idempoten, dapat dilacak, dan dapat dipulihkan |
| **Jujur pada pelanggan** | Harga akhir, estimasi, dan status selalu apa adanya. Tidak ada dark pattern |

### 5B.4 Arsitektur Teknis yang Direkomendasikan

Arsitektur dipilih sesuai skala usaha katering rumahan yang ingin bertumbuh: **modular monolith** (satu aplikasi backend dengan modul terpisah rapi), bukan microservices. Ini lebih ringan untuk dikembangkan dan dioperasikan, dan modul dapat dipecah bila skala menuntut.

```mermaid
flowchart LR
    subgraph Client
        CW[Customer Website PWA]
        AD[Admin Dashboard]
    end
    CDN[CDN dan Object Storage untuk gambar]
    subgraph Backend[Backend Modular Monolith]
        API[REST API dan Auth]
        CAT[Modul Katalog dan Menu]
        ORD[Modul Pesanan dan Stok]
        PAY[Modul Pembayaran]
        DLV[Modul Pengiriman]
        PRM[Modul Promosi]
        RPT[Modul Laporan]
    end
    Q[Antrean Job dan Scheduler]
    C[(Cache)]
    DB[(Database Relasional)]
    PG[Payment Gateway]
    CR[Penyedia Kurir]
    N[Notifikasi Email atau WhatsApp]
    CW --> API
    AD --> API
    CW --> CDN
    API --> C
    API --> DB
    ORD --> DB
    PAY --> PG
    PG -- webhook --> API
    DLV --> CR
    CR -- webhook --> API
    API --> Q
    Q --> N
    Q --> DB
```

| Komponen | Rekomendasi | Alasan |
| --- | --- | --- |
| Frontend customer | Aplikasi web responsif berbasis komponen, dengan *server-side rendering* atau *static generation* untuk halaman katalog dan menu. Dapat dipasang sebagai PWA | Muat cepat, ramah mesin pencari, hemat data |
| Admin dashboard | Aplikasi web terpisah atau area terproteksi dengan bundle sendiri | Pengguna dan kebutuhan berbeda, tidak membebani customer |
| Backend | Satu aplikasi REST dengan modul per domain. Framework bebas (misalnya Laravel, NestJS, atau sejenis) asalkan mendukung transaksi database, antrean, dan penjadwal | Cepat dibangun, mudah dirawat |
| Database | Database relasional (PostgreSQL atau MySQL) | Transaksi ACID wajib untuk stok dan pembayaran |
| Cache | Cache di memori untuk katalog, kategori, pengaturan toko, dan hasil hitungan menu hari ini. Kadaluwarsa singkat dan dibatalkan saat admin mengubah data | Mengurangi beban baca |
| Antrean dan scheduler | Antrean job untuk notifikasi, pemrosesan webhook berat, ekspor laporan, dan scheduler untuk kedaluwarsa pesanan, rekonsiliasi, pengingat stok | Respons API tetap cepat |
| Gambar | Penyimpanan objek dan CDN. Unggahan dikonversi ke WebP, dibuat beberapa ukuran, batas 2 MB sebelum kompresi | Gambar adalah beban terbesar halaman makanan |
| Pembayaran dan kurir | Lapisan adaptor (*adapter*) per penyedia di belakang antarmuka yang sama | Ganti atau tambah penyedia tanpa mengubah logika pesanan |
| Notifikasi | Antarmuka notifikasi dengan kanal pluggable (email, WhatsApp bila tersedia, notifikasi dalam aplikasi) | Fleksibel terhadap hasil verifikasi |

**Langkah skalabilitas dan ketahanan:**

| Area | Langkah |
| --- | --- |
| Stok pada lonjakan pesanan | Reservasi lewat pembaruan bersyarat di database (5.3). Cache tidak dipakai sebagai penentu stok, hanya untuk tampilan |
| Baca berat | Katalog dan menu hari ini di-cache dan dilayani dari CDN atau cache halaman. Paginasi bertahap. Indeks pada kolom pencarian dan filter |
| Tulis berat | Webhook diterima cepat (simpan lalu balas 200), diproses lewat antrean |
| Kegagalan pihak ketiga | Batas waktu (*timeout*), percobaan ulang bertahap, dan *circuit breaker* sederhana. Metode yang gagal disembunyikan sementara |
| Tanpa titik tunggal | Backup database harian, uji pemulihan berkala, konfigurasi lewat variabel lingkungan |
| Observabilitas | Log terstruktur dengan ID pesanan, pemantauan galat, peringatan untuk: webhook gagal, antrean menumpuk, pembayaran MISMATCH, pesanan tanpa kurir |
| Pertumbuhan | Replika baca, pemisahan modul pembayaran atau laporan menjadi layanan sendiri hanya bila terukur perlu |

**Anggaran kinerja (target yang dapat diuji saat QA):**

| Metrik | Target |
| --- | --- |
| Largest Contentful Paint halaman utama (4G) | di bawah 2,5 detik |
| Ukuran JavaScript awal halaman customer (terkompresi) | di bawah 200 KB sebagai target awal |
| Ukuran gambar kartu menu | di bawah 80 KB per gambar (WebP) |
| Waktu respons API baca katalog (persentil 95) | di bawah 300 ms |
| Waktu respons buat pesanan (persentil 95) | di bawah 1,5 detik, tidak termasuk pemanggilan PG |
| Beban uji awal | 300 pengguna bersamaan dan 100 pesanan per jam tanpa kesalahan stok |

### 5B.5 Model Ketersediaan Terpadu (Perbaikan Temuan 3)

Satu sumber kebenaran untuk stok dan kuota adalah tabel `inventory`, satu baris per **produk per tanggal layanan**.

| Mode ketersediaan produk (`availability_mode`) | Arti | Sumber kuota |
| --- | --- | --- |
| DAILY\_QUOTA | Produk dijual hanya pada tanggal tertentu lewat Today's Menu | Kuota dari Daily Menu per tanggal, dibuat sebagai baris `inventory` |
| STOCK | Produk tersedia setiap hari dengan stok terbatas (kue kering, frozen food) | Stok harian atau stok umum, dibuat otomatis per tanggal dari nilai default |
| MADE\_TO\_ORDER | Dibuat saat dipesan, tanpa stok, dibatasi kapasitas dapur harian | Batas kapasitas per tanggal (opsional) |

Rumus tetap: `tersedia = quota_total - sold - reserved`. Semua perhitungan di BAB V memakai tabel ini. Daily Menu hanya menyimpan **konfigurasi** (tanggal, harga harian, periode jual, kuota awal), sedangkan jumlah terjual dan ditahan hanya ada di `inventory`. Dengan begitu tidak ada dua angka yang bisa berbeda.

---

## BAB VI: SPESIFIKASI ADMIN DASHBOARD

### 6.1 Prinsip Umum Dashboard

| Prinsip | Ketentuan |
| --- | --- |
| Fokus tugas harian | Halaman awal menampilkan apa yang harus dikerjakan sekarang: pesanan baru, pesanan belum ada kurir, stok menipis, pembayaran bermasalah |
| Konsistensi tabel | Semua daftar memiliki pencarian, filter, pengurutan, paginasi sisi server, dan ekspor CSV untuk Owner |
| Aksi berisiko dikonfirmasi | Hapus, batal, ubah status ke tahap akhir, dan koreksi pembayaran memakai dialog konfirmasi dan alasan |
| Jejak audit | Setiap perubahan pada harga, stok, status pesanan, pembayaran, pengiriman, voucher, dan pengaturan tercatat: siapa, kapan, nilai lama, nilai baru |
| Tanpa hapus permanen untuk data transaksi | Menu, voucher, dan kategori yang sudah terpakai diarsipkan, bukan dihapus |
| Notifikasi operasional | Bunyi dan penanda pada pesanan baru. Notifikasi dalam dashboard bagi stok menipis, pembayaran MISMATCH, dan pesanan tanpa kurir |

Keterangan hak akses pada tiap modul: **A** = Admin, **O** = Owner. Huruf C, R, U, D mengikuti definisi di bagian 3.2.

### 6.2 Modul 1: Dashboard Overview

| Aspek | Spesifikasi |
| --- | --- |
| Fungsi | Gambaran cepat kondisi usaha hari ini dan tren singkat |
| Subfitur | Kartu ringkasan (pesanan hari ini, pendapatan hari ini, pesanan menunggu tindakan, rata-rata nilai pesanan). Grafik penjualan 7 dan 30 hari. Menu terlaris. Pesanan terbaru. Peringatan operasional (stok menipis, pembayaran MISMATCH, pesanan tanpa kurir, pesanan hampir telat). Filter tanggal. Saklar Toko Buka/Tutup |
| Hak akses | A: R (ringkasan operasional). O: R (termasuk pendapatan bersih dan ongkir) |
| Input | Rentang tanggal, filter kanal (website, marketplace bila tercatat) |
| Output | Angka ringkasan, grafik, daftar peringatan dengan tautan langsung ke halaman terkait |
| Proses bisnis | Data diambil dari agregat yang di-cache beberapa menit. Pendapatan hanya menghitung pesanan dengan pembayaran BERHASIL. Pesanan batal dan kedaluwarsa tidak dihitung |
| Hubungan | Membaca dari Order, Payment, Inventory, Delivery, Sales Analytics |

### 6.3 Modul 2: Menu Management

| Aspek | Spesifikasi |
| --- | --- |
| Fungsi | Mengelola data master makanan dan minuman |
| Subfitur | Daftar menu dengan filter kategori, status, dan ketersediaan. Tambah, ubah, arsipkan menu. Detail menu. Unggah banyak foto (maksimal 5, atur foto utama, urutan). Harga normal, deskripsi, komposisi, alergen, ukuran porsi, tingkat pedas, label. Mode ketersediaan (DAILY\_QUOTA, STOCK, MADE\_TO\_ORDER). Minimal dan maksimal pesan. Status aktif atau nonaktif. Duplikat menu. Ubah harga massal dengan pratinjau |
| Hak akses | A: C, R, U, arsipkan. O: C, R, U, D (hapus permanen hanya untuk menu yang belum pernah terjual) |
| Input | Nama, kategori, harga, deskripsi, foto, mode ketersediaan, stok awal atau kuota default, label, status |
| Output | Produk yang tampil di katalog. Entri audit untuk perubahan harga |
| Proses bisnis | Nama dan harga wajib. Harga bilangan bulat Rupiah lebih dari 0. Foto dikompres ke WebP dan dibuat beberapa ukuran. Perubahan harga hanya memengaruhi pesanan baru (BR-03). Menu yang pernah terjual hanya dapat diarsipkan (BR-18). Menu nonaktif tidak tampil dan hilang dari keranjang dengan pemberitahuan ke customer |
| Hubungan | Category (wajib satu kategori utama), Today's Menu, Inventory, Order Item (snapshot), Review, Promotion |

### 6.4 Modul 3: Today's Menu

| Aspek | Spesifikasi |
| --- | --- |
| Fungsi | Menentukan menu yang dijual pada tanggal tertentu beserta harga harian dan kuota |
| Subfitur | Kalender penjadwalan. Tambah menu ke tanggal tertentu atau rentang tanggal. Salin menu dari hari lain atau dari templat mingguan. Harga harian opsional. Kuota. Periode jual (jam mulai dan berhenti jual). Urutan tampil. Status: Tersedia, Habis, Ditutup. Tutup manual lebih awal. Pratinjau tampilan customer |
| Hak akses | A dan O: C, R, U, D (hapus hanya jika belum ada pesanan pada baris tersebut) |
| Input | Tanggal, produk, harga harian (opsional), kuota, jam jual, urutan |
| Output | Baris Daily Menu dan baris `inventory` untuk produk dan tanggal tersebut. Tampil di homepage dan katalog |
| Proses bisnis | Kuota minimal sama dengan jumlah terjual ditambah ditahan (tidak boleh diturunkan di bawah itu). Menu otomatis berstatus Habis saat tersedia mencapai 0 dan Ditutup saat melewati jam berhenti jual. Harga harian menggantikan harga normal hanya pada tanggal tersebut. Templat mingguan membuat draf yang harus dipublikasikan admin |
| Hubungan | Menu Management, Inventory, Cart dan Checkout, Notifikasi stok minimum |

### 6.5 Modul 4: New Arrivals

| Aspek | Spesifikasi |
| --- | --- |
| Fungsi | Menyorot menu baru di homepage dan katalog |
| Subfitur | Tandai menu sebagai Baru dengan tanggal mulai dan akhir. Pengaturan otomatis (menu yang dibuat dalam N hari terakhir, usulan 14 hari). Urutan manual. Jumlah maksimal tampil di homepage |
| Hak akses | A dan O: C, R, U, D (hanya penandaan, bukan menu) |
| Input | Produk, periode label, urutan |
| Output | Label Baru pada kartu dan blok Menu Terbaru di homepage |
| Proses bisnis | Label dicabut otomatis saat periode habis. Menu nonaktif atau habis tidak ditampilkan di blok homepage |
| Hubungan | Menu Management, Content Management (blok homepage) |

### 6.6 Modul 5: Best Seller

| Aspek | Spesifikasi |
| --- | --- |
| Fungsi | Menentukan produk terlaris untuk ditampilkan |
| Subfitur | Mode otomatis: peringkat berdasarkan jumlah porsi terjual pada jendela waktu (usulan 30 hari) dari pesanan berstatus selesai atau dibayar. Mode manual: admin menyematkan produk. Mode gabungan: sematan manual di atas, sisanya otomatis. Jumlah item dan jendela waktu dapat diatur. Pengecualian produk (misalnya musiman) |
| Hak akses | A dan O: R, U |
| Input | Jendela waktu, jumlah tampil, daftar sematan, daftar pengecualian |
| Output | Daftar Best Seller yang di-cache dan diperbarui terjadwal (misalnya tiap jam) |
| Proses bisnis | Perhitungan memakai data penjualan sebenarnya, bukan klik. Pesanan batal, gagal, dan kedaluwarsa tidak dihitung. Produk nonaktif disaring |
| Hubungan | Order Item, Sales Analytics, Homepage |

### 6.7 Modul 6: Category Management

| Aspek | Spesifikasi |
| --- | --- |
| Fungsi | Mengelola kategori makanan |
| Subfitur | Tambah, ubah, arsipkan kategori. Nama, ikon atau gambar, deskripsi singkat. Urutan dengan seret dan lepas. Aktif atau nonaktif. Jumlah produk per kategori |
| Hak akses | A: C, R, U. O: C, R, U, D |
| Input | Nama, ikon, urutan, status |
| Output | Kategori di navigasi, chip filter, dan homepage |
| Proses bisnis | Nama kategori unik. Kategori yang masih memiliki produk aktif tidak dapat dihapus, hanya dinonaktifkan atau produknya dipindahkan terlebih dahulu |
| Hubungan | Menu Management |

### 6.8 Modul 7: Order Management

| Aspek | Spesifikasi |
| --- | --- |
| Fungsi | Pusat kerja admin untuk memproses pesanan dari masuk sampai selesai |
| Subfitur | Daftar pesanan dengan tab status (Perlu Tindakan, Diproses, Siap, Dikirim, Selesai, Batal). Filter: tanggal layanan, metode penerimaan, metode bayar, status, pencarian nomor atau nama atau telepon. Tampilan Dapur (daftar menu yang harus dimasak per slot waktu, dijumlahkan per produk). Detail pesanan: customer, item dan catatan, jadwal, alamat atau pickup, pembayaran, pengiriman, riwayat status. Ubah status sesuai state machine. Batalkan pesanan dengan alasan. Cetak (struk dapur, label pengiriman, invoice). Catatan internal. Buat pesanan manual untuk pesanan lewat chat (Phase 2) |
| Hak akses | A: R, U status. O: R, U, setujui pembatalan dan refund di atas batas |
| Input | Aksi ubah status, alasan batal, catatan internal |
| Output | Perubahan status yang tercatat, notifikasi ke customer, pembaruan stok dan pengiriman |
| Proses bisnis | Hanya transisi sah (BAB VII bagian 7.1). Pesanan masuk Perlu Tindakan setelah pembayaran berhasil. Admin mengonfirmasi lalu memasak. Untuk delivery, status DIKIRIM dan SELESAI mengikuti status pengiriman (5A.9). Pembatalan setelah bayar memicu keputusan refund dan stok (BR-09, BR-11). Dua admin tidak dapat menimpa satu sama lain berkat pengecekan versi |
| Hubungan | Payment, Delivery, Inventory, Customer, Promotion, Notifikasi |

### 6.9 Modul 8: Payment Management

| Aspek | Spesifikasi |
| --- | --- |
| Fungsi | Memantau transaksi pembayaran dan menangani pengecualian |
| Subfitur | Daftar transaksi: nomor pesanan, metode (QRIS, VA bank, ShopeePay, Tanpa pembayaran), nominal, status, waktu dibuat dan dibayar, ID dari PG. Detail dan riwayat event (webhook, cek status). Antrean pengecualian: MISMATCH, REFUND\_REQUIRED, pending lama. Cek status manual ke PG. Catat refund dengan alasan. Rekonsiliasi harian (bagian 5.12). Ringkasan per metode dan biaya |
| Hak akses | A: R, ajukan refund. O: R, U (koreksi dan rekonsiliasi), setujui refund, ubah konfigurasi pembayaran |
| Input | Aksi refund, penandaan selisih rekonsiliasi, alasan koreksi |
| Output | Status pembayaran konsisten dengan PG, laporan rekonsiliasi |
| Proses bisnis | Status BERHASIL hanya dari webhook atau cek status server-ke-server, tidak dapat diset manual oleh Admin. Koreksi manual oleh Owner wajib berisi bukti dan alasan (BR-05, BR-20). Data transaksi tidak dapat dihapus |
| Hubungan | Order, Inventory (commit atau release), Sales Analytics, Settings (konfigurasi PG) |

### 6.10 Modul 9: Inventory Management

| Aspek | Spesifikasi |
| --- | --- |
| Fungsi | Mengelola stok dan kuota per produk per tanggal |
| Subfitur | Tampilan stok per tanggal: kuota, terjual, ditahan, tersedia. Penyesuaian stok manual dengan alasan (restock, rusak, sampel). Stok harian default per produk. Tandai Habis sekarang. Batas stok minimum dan notifikasi. Riwayat pergerakan stok (RESERVE, COMMIT, RELEASE, RETURN, ADJUST). Ekspor |
| Hak akses | A dan O: C, R, U (penyesuaian). Hapus tidak tersedia |
| Input | Produk, tanggal, jumlah penyesuaian, alasan |
| Output | Baris `inventory` terbarui, baris `stock_movements` bertipe ADJUST |
| Proses bisnis | Stok tidak boleh negatif (BR-02). Penyesuaian di bawah jumlah terjual ditambah ditahan ditolak. Notifikasi dikirim saat tersedia kurang dari atau sama dengan batas minimum, sekali per ambang agar tidak berulang. Semua perubahan tercatat |
| Hubungan | Today's Menu, Menu Management, Order (reservasi), Payment (commit) |

### 6.11 Modul 10: Promotion Management

| Aspek | Spesifikasi |
| --- | --- |
| Fungsi | Mengelola diskon, voucher, kode promo, dan gratis ongkir |
| Subfitur | Diskon produk (persen atau nominal) dengan periode. Voucher: kode, jenis (persentase dengan batas maksimal, nominal, gratis ongkir), minimal belanja, kuota total, batas per customer, periode, metode penerimaan berlaku, kategori atau produk berlaku, dapat digabung atau tidak. Voucher khusus customer baru. Gratis ongkir ambang belanja. Pratinjau dampak (simulasi). Pemakaian dan sisa kuota. Aktif dan nonaktif |
| Hak akses | A: C, R, U (terbatas nilai maksimal yang ditetapkan Owner). O: C, R, U, D |
| Input | Kode, jenis, nilai, syarat, periode, kuota |
| Output | Aturan promosi yang dipakai perhitungan keranjang |
| Proses bisnis | Kode unik. Periode awal harus sebelum akhir. Voucher yang sudah dipakai tidak dapat dihapus, hanya dinonaktifkan. Kuota voucher ditahan saat pesanan dibuat dan dikembalikan saat batal (5.4). Diskon tidak boleh membuat total negatif |
| Hubungan | Cart dan Checkout, Order, Delivery (gratis ongkir), Customer, Sales Analytics |

### 6.12 Modul 11: Customer Management

| Aspek | Spesifikasi |
| --- | --- |
| Fungsi | Melihat dan mengelola data pelanggan |
| Subfitur | Daftar customer dengan pencarian nama atau telepon. Profil, kontak, alamat tersimpan, riwayat pesanan, total belanja, pesanan terakhir. Catatan internal. Blokir atau aktifkan akun (untuk penyalahgunaan). Segmen sederhana (pelanggan baru, setia, lama tidak memesan) untuk promo |
| Hak akses | A: R, U (catatan, status). O: R, U, D (anonimkan atas permintaan hapus data) |
| Input | Catatan, status akun |
| Output | Profil dan riwayat lengkap |
| Proses bisnis | Nomor telepon dan data pribadi hanya dapat dilihat oleh peran yang berwenang. Permintaan hapus data menganonimkan profil dan mempertahankan data transaksi untuk pembukuan |
| Hubungan | Order, Delivery (alamat), Review, Promotion |

### 6.13 Modul 12: Delivery Management

Modul ini mengikuti **bagian 5A.10 sebagai spesifikasi utama** (konfigurasi metode, ongkir, area layanan, informasi kurir, antrean belum ada kurir, status pengiriman, nomor referensi, riwayat, dan integrasi kurir). Tambahan untuk melengkapi kerangka modul:

| Aspek | Spesifikasi |
| --- | --- |
| Hak akses | A: R, U (antrean, penugasan, status). O: C, R, U, D (konfigurasi, tarif, integrasi) |
| Input | Penugasan kurir, data booking manual, perubahan status, tarif |
| Output | Pengiriman dengan riwayat status, notifikasi ke customer, pembaruan status pesanan |
| Proses bisnis | BR-D01 sampai BR-D22 |
| Hubungan | Order, Payment (ongkir), Promotion (gratis ongkir), Customer (alamat), Settings (lokasi toko), Sales Analytics |

### 6.14 Modul 13: Review Management

| Aspek | Spesifikasi |
| --- | --- |
| Fungsi | Memantau dan memoderasi ulasan |
| Subfitur | Daftar ulasan dengan filter rating, produk, tanggal, status. Sembunyikan atau tampilkan ulasan. Balas ulasan secara publik. Tandai sebagai testimoni homepage. Rata-rata rating per produk. Peringatan untuk rating rendah beruntun |
| Hak akses | A: R, U (moderasi, balas), sembunyikan. O: R, U, D |
| Input | Aksi moderasi, teks balasan, penanda testimoni |
| Output | Ulasan yang tampil, rating agregat |
| Proses bisnis | Admin tidak dapat mengubah isi ulasan atau rating customer. Ulasan yang disembunyikan tetap dihitung di arsip tetapi tidak di rata-rata publik bila melanggar aturan (alasan dicatat) |
| Hubungan | Order (verifikasi pembeli), Menu Management, Content (testimoni) |

### 6.15 Modul 14: Content Management

| Aspek | Spesifikasi |
| --- | --- |
| Fungsi | Mengatur isi halaman customer tanpa mengubah kode |
| Subfitur | Banner hero dan promosi (gambar, judul, tautan, periode, urutan, tampil di desktop dan mobile). Urutan dan penampilan blok homepage. Informasi usaha (cerita, foto dapur, sertifikasi bila ada). Kontak (telepon, WhatsApp, email, alamat, peta). Jam operasional per hari dan hari libur. Tautan sosial dan marketplace (ShopeeFood, GoFood). Halaman kebijakan (privasi, syarat, pembatalan, pengiriman). Pratinjau sebelum publikasi |
| Hak akses | A dan O: C, R, U, D |
| Input | Gambar, teks, tautan, jadwal tayang |
| Output | Konten yang tampil di Customer Website |
| Proses bisnis | Gambar dikompres otomatis. Banner kedaluwarsa otomatis disembunyikan. Tautan marketplace hanya tampil jika terisi dan aktif. Jam operasional dipakai langsung oleh validasi jadwal checkout (BR-08), sehingga satu sumber data |
| Hubungan | Settings, Promotion (banner promo), Review (testimoni), Customer Website |

### 6.16 Modul 15: Sales Analytics

| Aspek | Spesifikasi |
| --- | --- |
| Fungsi | Laporan dan analisis penjualan untuk keputusan usaha |
| Subfitur | Laporan penjualan harian, mingguan, bulanan. Pendapatan kotor dan bersih (setelah diskon, sebelum biaya PG). Produk terlaris dan kurang laku. Jam dan hari tersibuk. Penjualan per kategori. Distribusi metode pembayaran dan metode penerimaan. Laporan ongkir: ditagih versus biaya aktual kurir. Tingkat pembatalan dan kedaluwarsa. Pelanggan baru versus berulang. Pemakaian voucher dan dampaknya. Ekspor CSV dan PDF. Klik pengalihan ShopeeFood dan GoFood (jumlah klik, bukan penjualan) |
| Hak akses | A: R (operasional). O: R lengkap, ekspor keuangan |
| Input | Rentang tanggal, filter, pengelompokan |
| Output | Grafik, tabel, berkas ekspor |
| Proses bisnis | Hanya pesanan dengan pembayaran BERHASIL (dan Rp0 sah) yang masuk pendapatan. Angka dihitung dari snapshot `order_items`, bukan harga terkini. Penjualan di marketplace tidak otomatis ada (bagian 5.9 huruf D) |
| Hubungan | Semua modul transaksi |

### 6.17 Modul 16: Settings

| Aspek | Spesifikasi |
| --- | --- |
| Fungsi | Pengaturan inti website dan sistem |
| Subfitur | Profil usaha dan logo. Saklar Toko Buka/Tutup dan Pause Pesanan dengan pesan kustom. Lokasi toko (titik asal pengiriman dan alamat pickup). Waktu persiapan, lead time, cutoff harian, batas pre-order, kapasitas per slot. Kebijakan pembatalan dan batas waktu. Metode pembayaran aktif dan konfigurasi PG (Owner). Batas waktu bayar per metode. Template notifikasi (email atau WhatsApp). Akun admin dan peran (Owner). Log aktivitas. Pencadangan dan status sistem. Pengaturan SEO dasar |
| Hak akses | A: R, U terbatas (operasional). O: C, R, U, D penuh |
| Input | Nilai konfigurasi |
| Output | Konfigurasi yang dibaca modul lain dan di-cache |
| Proses bisnis | Perubahan konfigurasi sensitif (PG, kredensial, peran) memerlukan konfirmasi ulang password Owner dan tercatat. Perubahan pengaturan operasional tidak memengaruhi pesanan yang sudah dibuat |
| Hubungan | Seluruh modul |

### 6.18 Peta Hubungan Antarmodul

```mermaid
flowchart LR
    CAT[Category] --> MENU[Menu Management]
    MENU --> TM[Today's Menu]
    MENU --> NA[New Arrivals]
    TM --> INV[Inventory]
    MENU --> INV
    INV --> ORD[Order Management]
    PRM[Promotion] --> ORD
    ORD --> PAY[Payment Management]
    ORD --> DLV[Delivery Management]
    ORD --> CUS[Customer Management]
    ORD --> REV[Review Management]
    ORD --> SAL[Sales Analytics]
    PAY --> SAL
    DLV --> SAL
    ORD --> BS[Best Seller]
    SET[Settings] --> ORD
    SET --> DLV
    SET --> PAY
    CNT[Content Management] --> HOME[Homepage Customer]
    BS --> HOME
    NA --> HOME
    TM --> HOME
    REV --> CNT
```

---

## BAB VII: ALUR PROSES BISNIS DAN WORKFLOW

Semua diagram memakai sintaks Mermaid sehingga dapat disalin ke dokumentasi teknis. Label status mengikuti state machine di bagian 7.1 yang menjadi **satu-satunya acuan status pesanan**.

### 7.1 State Machine Status Pesanan (Acuan Tunggal)

```mermaid
stateDiagram-v2
    [*] --> MENUNGGU_PEMBAYARAN: Pesanan dibuat, stok ditahan
    MENUNGGU_PEMBAYARAN --> PEMBAYARAN_BERHASIL: Webhook valid atau total Rp0
    MENUNGGU_PEMBAYARAN --> KEDALUWARSA: Lewat batas bayar
    MENUNGGU_PEMBAYARAN --> DIBATALKAN: Customer atau admin batal
    PEMBAYARAN_BERHASIL --> DIKONFIRMASI: Admin konfirmasi
    PEMBAYARAN_BERHASIL --> DIBATALKAN: Ditolak admin, refund
    DIKONFIRMASI --> DIPROSES: Dapur mulai memasak
    DIKONFIRMASI --> DIBATALKAN: Dibatalkan, refund
    DIPROSES --> SIAP_DIAMBIL: Pickup siap
    DIPROSES --> DIKIRIM: Kurir menjemput
    DIPROSES --> DIBATALKAN: Pengecualian, persetujuan Owner
    SIAP_DIAMBIL --> SELESAI: Kode cocok, diserahkan
    SIAP_DIAMBIL --> TIDAK_DIAMBIL: Lewat batas ambil
    DIKIRIM --> SELESAI: Terkirim
    DIKIRIM --> DIBATALKAN: Gagal kirim dan dikembalikan
    KEDALUWARSA --> [*]
    DIBATALKAN --> [*]
    TIDAK_DIAMBIL --> [*]
    SELESAI --> [*]
```

| Transisi | Pemicu | Syarat (guard) | Efek stok dan lain-lain |
| --- | --- | --- | --- |
| Dibuat ke MENUNGGU\_PEMBAYARAN | Customer menekan Buat Pesanan | Validasi 5.6 lolos | RESERVE stok, voucher, slot |
| MENUNGGU ke PEMBAYARAN\_BERHASIL | Webhook atau cek status valid, atau total Rp0 | Nominal cocok, belum kedaluwarsa (atau late payment lolos 5.11) | COMMIT stok, voucher terpakai |
| MENUNGGU ke KEDALUWARSA | Scheduler | Melewati `expires_at` dan PG tidak melaporkan berhasil | RELEASE stok, voucher, slot |
| MENUNGGU ke DIBATALKAN | Customer atau admin | Belum dibayar | RELEASE |
| PEMBAYARAN\_BERHASIL ke DIKONFIRMASI | Admin (atau otomatis bila Owner mengaktifkan konfirmasi otomatis) | Kapasitas dapur memadai | Membuat pengiriman (UNASSIGNED) untuk delivery |
| ke DIBATALKAN setelah bayar | Admin dengan alasan (Owner menyetujui bila melewati batas) | Mengikuti kebijakan BR-09 | Keputusan refund dan stok (BR-11) |
| DIKONFIRMASI ke DIPROSES | Admin atau tampilan dapur | Tanggal dan jam layanan tiba atau mendekat | Tidak ada |
| DIPROSES ke SIAP\_DIAMBIL | Admin | Metode PICKUP | Kode pickup ditampilkan |
| DIPROSES ke DIKIRIM | Status pengiriman menjadi PICKED\_UP | Metode bukan PICKUP | Notifikasi dalam pengiriman |
| SIAP\_DIAMBIL ke SELESAI | Admin | Kode cocok | Mengaktifkan review |
| SIAP\_DIAMBIL ke TIDAK\_DIAMBIL | Scheduler atau admin | Lewat batas ambil | Tanpa refund otomatis |
| DIKIRIM ke SELESAI | Status pengiriman DELIVERED | Tidak ada | Mengaktifkan review |
| DIKIRIM ke DIBATALKAN | Admin (Owner menyetujui) | Pengiriman FAILED dan RETURNED | Refund sesuai kebijakan |

Status pembayaran dan status pengiriman adalah status terpisah yang berjalan paralel (5.11 dan 5A.9). Status pesanan hanya berubah sesuai tabel ini. Pembaruan menggunakan pengecekan versi agar dua aksi bersamaan tidak saling menimpa.

### 7.2 Customer Journey

```mermaid
flowchart LR
    A["Kenali: buka website atau tautan promo"] --> B["Jelajah: lihat Menu Hari Ini dan katalog"]
    B --> C["Pilih: tambah ke keranjang"]
    C --> D["Atur: cek keranjang dan voucher"]
    D --> E["Checkout: metode penerimaan dan jadwal"]
    E --> F["Bayar: QRIS, VA, atau ShopeePay"]
    F --> G["Tunggu: lacak status pesanan"]
    G --> H["Terima: pickup atau diantar"]
    H --> I["Ulas: beri rating"]
    I --> J["Ulang: pesan lagi"]
    J --> B
```

| Tahap | Tujuan customer | Hambatan umum | Solusi di sistem |
| --- | --- | --- | --- |
| Kenali | Tahu apa yang dijual hari ini | Menu tidak jelas | Menu Hari Ini di bagian atas homepage |
| Jelajah | Menemukan menu cocok | Terlalu banyak pilihan | Kategori sticky, pencarian, label |
| Pilih | Memasukkan ke keranjang cepat | Harus buka banyak halaman | Tombol tambah di kartu, mini-cart |
| Atur | Memastikan total benar | Takut biaya tersembunyi | Rincian harga transparan |
| Checkout | Mengisi data singkat | Form panjang | Isi otomatis, guest checkout |
| Bayar | Membayar aman | Metode tidak familiar | QRIS, VA, ShopeePay dalam satu lembar |
| Tunggu | Tahu status | Bertanya ke admin | Timeline dan estimasi |
| Terima | Menerima pesanan tepat waktu | Kurir sulit dihubungi | Info kurir dan catatan |
| Ulas dan ulang | Berbagi dan memesan lagi | Lupa | Pengingat ulasan, tombol Pesan Lagi |

### 7.3 Homepage sampai Pemilihan Produk

```mermaid
flowchart TD
    A["Customer membuka homepage"] --> B{"Toko sedang buka?"}
    B -- Tidak --> C["Tampil banner Tutup dan jadwal buka berikutnya"]
    B -- Ya --> D["Tampil Menu Hari Ini"]
    C --> E["Customer pilih tanggal pre-order"]
    D --> F{"Ada menu hari ini?"}
    F -- Tidak --> E
    F -- Ya --> G["Customer pilih produk"]
    E --> G
    G --> H{"Produk tersedia?"}
    H -- Habis --> I["Tampil label Habis, sarankan menu serupa"]
    I --> G
    H -- Ya --> J{"Perlu catatan atau opsi?"}
    J -- Ya --> K["Buka detail produk, isi jumlah dan catatan"]
    J -- Tidak --> L["Tambah cepat lewat tombol plus"]
    K --> M["Tambah ke keranjang"]
    L --> M
    M --> N["Mini-cart diperbarui"]
```

### 7.4 Shopping Cart sampai Checkout

```mermaid
flowchart TD
    A["Buka keranjang"] --> B["Server validasi ulang stok, harga, jadwal"]
    B --> C{"Ada baris bermasalah?"}
    C -- Ya --> D["Tandai baris, tawarkan sesuaikan atau hapus"]
    D --> B
    C -- Tidak --> E{"Tanggal layanan lebih dari satu?"}
    E -- Ya --> F["Tampil grup per tanggal, pilih Checkout tanggal ini"]
    E -- Tidak --> G{"Pakai voucher?"}
    F --> G
    G -- Ya --> H{"Voucher valid?"}
    H -- Tidak --> I["Tampil alasan tidak valid"]
    I --> G
    H -- Ya --> J["Hitung subtotal dan diskon"]
    G -- Tidak --> J
    J --> K{"Login atau guest?"}
    K -- Guest --> L["Isi nama dan nomor WhatsApp"]
    K -- Login --> M["Data terisi otomatis"]
    L --> N["Halaman checkout"]
    M --> N
```

### 7.5 Checkout sampai Payment Gateway

```mermaid
flowchart TD
    A["Pilih metode penerimaan: Pickup, Internal, GoSend, Shopee"] --> B{"Pickup?"}
    B -- Ya --> C["Pilih slot ambil"]
    B -- Tidak --> D["Isi alamat dan penerima, pilih jadwal"]
    D --> E{"Dalam area dan jam layanan?"}
    E -- Tidak --> F["Tampil alasan, sarankan metode atau jadwal lain"]
    F --> A
    E -- Ya --> G["Hitung ongkir di server"]
    C --> H["Ringkasan dan total"]
    G --> H
    H --> I["Pilih metode pembayaran"]
    I --> J["Tekan Buat Pesanan dan Bayar"]
    J --> K{"Total sama dengan Rp0?"}
    K -- Ya --> L["Pesanan langsung PEMBAYARAN_BERHASIL"]
    K -- Tidak --> M["Server: cek idempotency, validasi, kunci stok"]
    M --> N{"Validasi lolos?"}
    N -- Tidak --> O["Tampil baris bermasalah, tidak ada pesanan dibuat"]
    O --> H
    N -- Ya --> P["Buat pesanan MENUNGGU_PEMBAYARAN"]
    P --> Q["Minta pembayaran ke PG"]
    Q --> R{"PG merespons?"}
    R -- Tidak --> S["Tampil Coba Lagi, pesanan tetap menunggu"]
    R -- Ya --> T["Tampil QR, nomor VA, atau pengalihan ShopeePay"]
```

### 7.6 Pembayaran Berhasil dan Gagal

```mermaid
flowchart TD
    A["Customer menunggu pembayaran"] --> B{"Event dari PG atau waktu habis?"}
    B -- "Webhook berhasil" --> C{"Signature, nominal, order valid?"}
    C -- Tidak --> D["Tandai MISMATCH, antrean admin"]
    C -- Ya --> E{"Pesanan masih menunggu?"}
    E -- Ya --> F["Pembayaran BERHASIL, COMMIT stok, notifikasi"]
    E -- "Sudah kedaluwarsa" --> G{"Stok masih tersedia?"}
    G -- Ya --> H["Hidupkan kembali pesanan, proses normal"]
    G -- Tidak --> I["REFUND_REQUIRED, admin hubungi customer"]
    B -- "Webhook gagal" --> J["Pembayaran GAGAL, tawarkan Coba Lagi atau Ganti Metode"]
    J --> A
    B -- "Waktu habis" --> K["Cek status terakhir ke PG"]
    K --> L{"PG melaporkan berhasil?"}
    L -- Ya --> C
    L -- Tidak --> M["KEDALUWARSA, RELEASE stok dan voucher"]
    F --> N["Lanjut ke pemrosesan pesanan admin"]
    H --> N
```

### 7.7 Order Processing oleh Admin

```mermaid
flowchart TD
    A["Notifikasi pesanan baru"] --> B["Admin buka detail pesanan"]
    B --> C{"Kapasitas dapur dan data valid?"}
    C -- Tidak --> D["Hubungi customer, tolak dengan alasan, jalankan refund"]
    C -- Ya --> E["Konfirmasi pesanan"]
    E --> F["Tampilan Dapur: dikelompokkan per slot waktu"]
    F --> G["Mulai memasak, status DIPROSES"]
    G --> H{"Metode penerimaan?"}
    H -- Pickup --> I["Status SIAP_DIAMBIL, kode pickup aktif"]
    I --> J{"Diambil tepat waktu?"}
    J -- Ya --> K["Cek kode, SELESAI"]
    J -- Tidak --> L["TIDAK_DIAMBIL sesuai kebijakan"]
    H -- "Internal atau pihak ketiga" --> M["Proses pengiriman, bagian 7.11"]
    M --> N{"Terkirim?"}
    N -- Ya --> O["SELESAI, aktifkan review"]
    N -- Tidak --> P["FAILED, admin putuskan kirim ulang atau batal"]
```

### 7.8 Pengelolaan Menu Hari Ini

```mermaid
flowchart TD
    A["Admin buka Today's Menu"] --> B["Pilih tanggal"]
    B --> C{"Gunakan templat atau salin hari lain?"}
    C -- Ya --> D["Muat draf menu"]
    C -- Tidak --> E["Tambah produk satu per satu"]
    D --> F["Atur harga harian, kuota, jam jual, urutan"]
    E --> F
    F --> G{"Kuota valid dan produk aktif?"}
    G -- Tidak --> H["Tampil galat, perbaiki"]
    H --> F
    G -- Ya --> I["Publikasikan"]
    I --> J["Buat baris inventory untuk tanggal tersebut"]
    J --> K["Tampil di homepage dan katalog"]
    K --> L{"Kuota habis atau jam jual lewat?"}
    L -- Habis --> M["Status Habis otomatis"]
    L -- "Jam lewat" --> N["Status Ditutup otomatis"]
    L -- "Admin tutup manual" --> N
```

### 7.9 Pengelolaan Menu Terbaru

```mermaid
flowchart TD
    A["Admin tambah atau ubah menu"] --> B{"Tandai sebagai Baru?"}
    B -- Tidak --> C["Menu tersimpan tanpa label"]
    B -- Ya --> D["Atur tanggal mulai dan akhir label"]
    D --> E["Label Baru aktif"]
    E --> F["Tampil di blok Menu Terbaru dan kartu produk"]
    F --> G{"Periode berakhir?"}
    G -- Ya --> H["Label dicabut otomatis"]
    G -- Tidak --> F
    F --> I{"Menu nonaktif atau habis?"}
    I -- Ya --> J["Disaring dari blok homepage"]
```

### 7.10 Pengelolaan Stok

```mermaid
flowchart TD
    A["Pesanan dibuat"] --> B["RESERVE: reserved bertambah"]
    B --> C{"Pembayaran berhasil?"}
    C -- Ya --> D["COMMIT: reserved turun, sold naik"]
    C -- "Gagal atau kedaluwarsa atau batal" --> E["RELEASE: reserved turun"]
    D --> F{"Pesanan dibatalkan setelah bayar?"}
    F -- Ya --> G{"Sudah dimasak?"}
    G -- Tidak --> H["RETURN: sold turun, stok kembali"]
    G -- Ya --> I["Tidak dikembalikan, catat sebagai produksi terbuang"]
    F -- Tidak --> J["Selesai"]
    D --> K{"Tersedia di bawah batas minimum?"}
    E --> K
    H --> K
    K -- Ya --> L["Notifikasi stok menipis ke admin sekali per ambang"]
    K -- Tidak --> M["Normal"]
    N["Admin penyesuaian manual"] --> O{"Hasil tidak kurang dari sold plus reserved?"}
    O -- Ya --> P["ADJUST dicatat dengan alasan"]
    O -- Tidak --> Q["Ditolak"]
```

### 7.11 Pengelolaan Pesanan Delivery dan Pickup

```mermaid
flowchart TD
    A["Pesanan DIKONFIRMASI"] --> B{"Metode penerimaan"}
    B -- PICKUP --> C["Slot ambil, SIAP_DIAMBIL, serah terima dengan kode"]
    B -- INTERNAL --> D["Tugaskan kurir internal"]
    B -- "GOSEND atau SHOPEE" --> E{"Mode integrasi"}
    E -- API --> F["Booking otomatis saat waktu jemput"]
    E -- MANUAL --> G["Masuk antrean Belum Ada Kurir, admin pesan di aplikasi penyedia"]
    F --> H{"Kurir ditemukan?"}
    G --> H
    D --> H
    H -- Tidak --> I["Coba ulang, ganti ke kurir internal, atau hubungi customer"]
    I --> H
    H -- Ya --> J["COURIER_ASSIGNED, simpan referensi dan data kurir"]
    J --> K["Kurir tiba, pesanan diserahkan, PICKED_UP"]
    K --> L["Pesanan DIKIRIM, ON_DELIVERY"]
    L --> M{"Penerima menerima?"}
    M -- Ya --> N["DELIVERED, pesanan SELESAI"]
    M -- Tidak --> O["FAILED, admin putuskan kirim ulang atau retur"]
    C --> P{"Diambil?"}
    P -- Ya --> N
    P -- Tidak --> Q["TIDAK_DIAMBIL"]
```

---

## BAB VIII: USE CASE DIAGRAM DAN ACTIVITY DIAGRAM

Mermaid tidak memiliki tipe use case diagram bawaan, sehingga use case digambar dengan flowchart: persegi panjang bulat untuk aktor dan elips untuk use case. Notasi dapat dipindahkan ke alat UML bila diperlukan.

### 8.1 Use Case Diagram: Customer

```mermaid
flowchart LR
    CU(["Customer atau Guest"])
    PG(["Payment Gateway"])
    KR(["Penyedia Kurir"])
    subgraph Sistem["Customer Website"]
        UC1(("Lihat menu dan katalog"))
        UC2(("Cari dan filter menu"))
        UC3(("Kelola keranjang"))
        UC4(("Checkout"))
        UC5(("Pilih metode penerimaan"))
        UC6(("Bayar pesanan"))
        UC7(("Lacak pesanan"))
        UC8(("Kelola akun dan alamat"))
        UC9(("Lihat riwayat dan invoice"))
        UC10(("Pesan lagi"))
        UC11(("Beri ulasan"))
        UC12(("Buka ShopeeFood atau GoFood"))
    end
    CU --- UC1
    CU --- UC2
    CU --- UC3
    CU --- UC4
    CU --- UC7
    CU --- UC8
    CU --- UC9
    CU --- UC10
    CU --- UC11
    CU --- UC12
    UC4 -. include .-> UC5
    UC4 -. include .-> UC6
    UC6 --- PG
    UC5 --- KR
    UC10 -. extend .-> UC3
```

### 8.2 Use Case Diagram: Admin, Owner, dan Scheduler

```mermaid
flowchart LR
    AD(["Admin"])
    OW(["Owner"])
    SC(["Scheduler"])
    subgraph Dash["Admin Dashboard"]
        A1(("Kelola menu dan kategori"))
        A2(("Atur Menu Hari Ini"))
        A3(("Proses pesanan"))
        A4(("Kelola pengiriman dan kurir"))
        A5(("Kelola stok"))
        A6(("Kelola promosi"))
        A7(("Moderasi ulasan"))
        A8(("Kelola konten"))
        A9(("Pantau pembayaran"))
        A10(("Lihat laporan operasional"))
        O1(("Rekonsiliasi dan koreksi pembayaran"))
        O2(("Setujui refund dan pembatalan"))
        O3(("Atur tarif dan integrasi"))
        O4(("Laporan keuangan lengkap"))
        O5(("Kelola akun admin dan pengaturan"))
        S1(("Kedaluwarsa pesanan, rekonsiliasi, pengingat stok"))
    end
    AD --- A1
    AD --- A2
    AD --- A3
    AD --- A4
    AD --- A5
    AD --- A6
    AD --- A7
    AD --- A8
    AD --- A9
    AD --- A10
    OW --- O1
    OW --- O2
    OW --- O3
    OW --- O4
    OW --- O5
    SC --- S1
```

Owner memiliki seluruh hak Admin. Garis Owner hanya digambar untuk hak yang membedakan.

### 8.3 Deskripsi Use Case Utama

| Kode | Use case | Aktor | Prakondisi | Alur utama | Alur alternatif atau pengecualian | Pascakondisi |
| --- | --- | --- | --- | --- | --- | --- |
| UC-01 | Menambah produk ke keranjang | Customer, Guest | Produk aktif dan tersedia | Pilih produk, jumlah, catatan, tekan tambah | Stok kurang: jumlah dibatasi. Produk habis: tombol nonaktif | Baris keranjang tersimpan |
| UC-02 | Checkout | Customer, Guest | Keranjang valid | Pilih metode penerimaan, isi data, pilih jadwal, voucher, metode bayar, tekan Buat Pesanan | Validasi gagal: pesan di bagian terkait. Klik ganda: ditangani idempotensi | Pesanan MENUNGGU\_PEMBAYARAN, stok ditahan |
| UC-03 | Membayar pesanan | Customer, PG | Pesanan menunggu pembayaran | Tampil QR atau VA, customer bayar, webhook masuk | Gagal: Coba Lagi. Kedaluwarsa: Pesan Ulang | Pembayaran BERHASIL, stok COMMIT |
| UC-04 | Melacak pesanan | Customer, Guest | Pesanan ada | Buka halaman pesanan atau tautan bertoken | Token salah: ditolak dengan batas percobaan | Status terbaru tampil |
| UC-05 | Mengonfirmasi dan memproses pesanan | Admin | Pembayaran berhasil | Konfirmasi, masak, ubah status | Kapasitas penuh: tolak dengan alasan dan refund | Status sesuai state machine |
| UC-06 | Memesan kurir manual | Admin | Delivery UNASSIGNED, mode MANUAL | Pesan di aplikasi penyedia, input referensi dan data kurir | Tidak ada kurir: coba ulang atau ganti ke kurir internal | COURIER\_ASSIGNED |
| UC-07 | Mengatur Menu Hari Ini | Admin | Menu master ada | Pilih tanggal, tambah menu, atur kuota dan harga, publikasikan | Kuota di bawah terjual plus ditahan: ditolak | Baris inventory untuk tanggal tersebut |
| UC-08 | Mengatur promosi | Admin, Owner | Akses promosi | Buat voucher, atur syarat dan periode, aktifkan | Kode ganda: ditolak | Voucher dipakai perhitungan keranjang |
| UC-09 | Menangani pembayaran MISMATCH | Owner | Pembayaran ditandai MISMATCH | Tinjau data PG, putuskan terima, tolak, atau refund | Bukti tidak cukup: eskalasi ke PG | Pembayaran dan pesanan konsisten |
| UC-10 | Merekonsiliasi transaksi | Owner, Scheduler | Data PG tersedia | Sistem mencocokkan, Owner meninjau selisih | Selisih besar: eskalasi | Laporan rekonsiliasi |
| UC-11 | Memberi ulasan | Customer | Pesanan SELESAI dan masih dalam batas waktu | Beri bintang dan komentar | Di luar batas waktu: form tidak tampil | Ulasan tersimpan |
| UC-12 | Mengatur ongkir dan metode pengiriman | Owner | Akses konfigurasi | Ubah tarif, zona, aktif atau nonaktif metode | Metode Shopee belum terverifikasi: tidak dapat diaktifkan | Pesanan baru memakai konfigurasi baru |

### 8.4 Activity Diagram: Pemesanan End-to-End (Swimlane)

```mermaid
flowchart TD
    subgraph Customer
        C1["Pilih menu dan checkout"]
        C2["Bayar via QRIS atau VA"]
        C3["Lacak dan terima pesanan"]
    end
    subgraph Sistem
        S1["Validasi dan hitung total"]
        S2["Buat pesanan dan tahan stok"]
        S3["Proses webhook dan ubah status"]
        S4["Buat pengiriman"]
    end
    subgraph PG["Payment Gateway"]
        P1["Terbitkan QR atau VA"]
        P2["Kirim webhook"]
    end
    subgraph Admin
        A1["Konfirmasi dan masak"]
        A2["Atur kurir atau serah terima pickup"]
    end
    C1 --> S1 --> S2 --> P1 --> C2 --> P2 --> S3 --> A1 --> S4 --> A2 --> C3
```

### 8.5 Activity Diagram: Pembatalan dan Refund

```mermaid
flowchart TD
    A["Permintaan batal"] --> B{"Status pembayaran"}
    B -- "Belum bayar" --> C["Batalkan, RELEASE stok dan voucher"]
    B -- "Sudah bayar" --> D{"Status pesanan"}
    D -- "Sebelum DIPROSES" --> E["Setujui, refund sesuai kebijakan, RETURN stok"]
    D -- "DIPROSES" --> F["Owner putuskan: refund sebagian atau tolak"]
    D -- "DIKIRIM atau sesudahnya" --> G["Tidak dapat dibatalkan, tangani sebagai komplain"]
    E --> H{"Kurir sudah dipesan?"}
    F --> H
    H -- Ya --> I["Batalkan booking, catat biaya pembatalan"]
    H -- Tidak --> J["Lanjut"]
    I --> K["Catat refund di Payment Management"]
    J --> K
    K --> L["Notifikasi customer"]
```

---

## BAB IX: RANCANGAN DATABASE DAN ERD

### 9.1 Prinsip Perancangan

| Prinsip | Penerapan |
| --- | --- |
| Satu sumber kebenaran | Stok hanya di `inventory`. Status pembayaran final hanya di `payments`. Status pesanan hanya di `orders` |
| Snapshot untuk riwayat | Nama, harga, diskon, alamat, dan data kurir pada pesanan disalin saat transaksi, bukan ditautkan saja |
| Hanya tambah untuk catatan penting | `stock_movements`, `payment_transactions`, `order_status_history`, `delivery_status_history`, dan `audit_logs` tidak diubah atau dihapus |
| Uang sebagai bilangan bulat | Semua nominal Rupiah disimpan sebagai bilangan bulat (tanpa desimal) |
| Waktu terstandar | Waktu disimpan dalam UTC dan ditampilkan dalam WIB |
| Hapus lunak | Data master yang pernah dipakai transaksi diberi `archived_at`, tidak dihapus |
| Batasan di database | Kunci unik, kunci asing, dan *check constraint* menjaga aturan penting meski ada galat di aplikasi |

### 9.2 ERD Konseptual

```mermaid
erDiagram
    USERS ||--o| CUSTOMER_PROFILES : "memiliki"
    USERS ||--o{ ADDRESSES : "menyimpan"
    USERS ||--o{ CARTS : "memiliki"
    CARTS ||--o{ CART_ITEMS : "berisi"
    PRODUCTS ||--o{ CART_ITEMS : "dipilih"
    CATEGORIES ||--o{ PRODUCTS : "mengelompokkan"
    PRODUCTS ||--o{ PRODUCT_IMAGES : "memiliki"
    PRODUCTS ||--o{ PRODUCT_TAGS : "berlabel"
    TAGS ||--o{ PRODUCT_TAGS : "dipakai"
    PRODUCTS ||--o{ DAILY_MENUS : "dijadwalkan"
    PRODUCTS ||--o{ INVENTORY : "ketersediaan"
    DAILY_MENUS ||--o| INVENTORY : "mengatur_kuota"
    INVENTORY ||--o{ STOCK_MOVEMENTS : "mencatat"
    USERS ||--o{ ORDERS : "memesan"
    ORDERS ||--|{ ORDER_ITEMS : "berisi"
    PRODUCTS ||--o{ ORDER_ITEMS : "direferensikan"
    ORDERS ||--o{ ORDER_STATUS_HISTORY : "riwayat"
    ORDERS ||--o{ PAYMENTS : "dibayar_lewat"
    PAYMENTS ||--o{ PAYMENT_TRANSACTIONS : "event"
    ORDERS ||--|| DELIVERIES : "diterima_lewat"
    DELIVERY_METHODS ||--o{ DELIVERIES : "dipakai"
    DELIVERY_METHODS ||--o{ DELIVERY_FEE_RULES : "tarif"
    DELIVERIES }o--o| DELIVERY_ADDRESSES : "tujuan"
    COURIERS ||--o{ DELIVERIES : "ditugaskan"
    DELIVERIES ||--o{ DELIVERY_STATUS_HISTORY : "riwayat"
    PROMOTIONS ||--o{ VOUCHERS : "memiliki"
    PROMOTIONS ||--o{ PROMOTION_PRODUCTS : "berlaku_untuk"
    PRODUCTS ||--o{ PROMOTION_PRODUCTS : "termasuk"
    VOUCHERS ||--o{ VOUCHER_REDEMPTIONS : "dipakai"
    ORDERS ||--o| VOUCHER_REDEMPTIONS : "menggunakan"
    ORDER_ITEMS ||--o| REVIEWS : "diulas"
    USERS ||--o{ REVIEWS : "menulis"
    USERS ||--o{ AUDIT_LOGS : "melakukan"
```

### 9.3 Kamus Data: Fungsi, Atribut Penting, dan Kunci

Keterangan: PK = primary key, FK = foreign key, UQ = kunci unik. Setiap tabel juga memiliki `created_at` dan `updated_at`.

| Tabel | Fungsi | Atribut penting | PK dan FK |
| --- | --- | --- | --- |
| `users` | Akun login semua peran | id, role (CUSTOMER, ADMIN, OWNER), email (UQ, nullable), phone (UQ, nullable), password\_hash, status (AKTIF, BLOKIR), last\_login\_at, two\_factor\_enabled | PK id |
| `customer_profiles` | Data profil customer | user\_id, full\_name, avatar\_url, birth\_date (opsional), marketing\_consent, anonymized\_at | PK user\_id, FK users.id (one-to-one) |
| `addresses` | Alamat tersimpan customer | id, user\_id, label, recipient\_name, recipient\_phone, address\_line, kelurahan, kecamatan, city, postal\_code, latitude, longitude, landmark, is\_default | PK id, FK user\_id |
| `categories` | Kategori makanan | id, name (UQ), slug (UQ), icon\_url, sort\_order, is\_active, archived\_at | PK id |
| `products` | Data master makanan | id, category\_id, name, slug (UQ), description, ingredients, allergens, portion\_info, spice\_level, base\_price, availability\_mode (DAILY\_QUOTA, STOCK, MADE\_TO\_ORDER), min\_qty, max\_qty, default\_daily\_stock, is\_active, is\_new\_until, rating\_avg, rating\_count, archived\_at | PK id, FK category\_id |
| `product_images` | Foto produk | id, product\_id, url, variants (ukuran), sort\_order, is\_primary | PK id, FK product\_id |
| `tags`, `product_tags` | Label (Pedas, Vegetarian, dll.), many-to-many | tags: id, name (UQ). product\_tags: product\_id, tag\_id | PK gabungan (product\_id, tag\_id), FK keduanya |
| `daily_menus` | Konfigurasi menu per tanggal | id, product\_id, service\_date, price\_override, quota\_initial, sell\_from, sell\_until, sort\_order, status (DRAFT, PUBLISHED, DITUTUP) | PK id, UQ (product\_id, service\_date), FK product\_id |
| `inventory` | **Sumber tunggal** stok dan kuota per produk per tanggal | id, product\_id, service\_date, quota\_total, sold, reserved, low\_stock\_threshold, status. *Check*: quota\_total - sold - reserved tidak boleh kurang dari 0 | PK id, UQ (product\_id, service\_date), FK product\_id |
| `stock_movements` | Riwayat pergerakan stok (hanya tambah) | id, inventory\_id, order\_id (nullable), type (RESERVE, COMMIT, RELEASE, RETURN, ADJUST), qty, balance\_after, reason, created\_by, created\_at | PK id, FK inventory\_id, order\_id, created\_by |
| `carts` | Keranjang | id, user\_id (nullable), session\_token (UQ), expires\_at | PK id, FK user\_id |
| `cart_items` | Baris keranjang | id, cart\_id, product\_id, service\_date, qty, note, note\_hash, price\_reference | PK id, FK cart\_id, product\_id. UQ (cart\_id, product\_id, service\_date, note\_hash) |
| `orders` | Pesanan | id, order\_number (UQ), user\_id (nullable untuk guest), customer\_name, customer\_phone, tracking\_token (UQ, acak panjang), service\_date, slot\_start, slot\_end, delivery\_method\_code, status, subtotal, discount\_total, delivery\_fee, delivery\_discount, grand\_total, idempotency\_key (UQ), customer\_note, expires\_at, version, cancel\_reason, cancelled\_by, confirmed\_at, completed\_at | PK id, FK user\_id |
| `order_items` | Item pesanan dengan snapshot | id, order\_id, product\_id, product\_name, base\_price, unit\_price, discount\_per\_unit, qty, line\_total, note, is\_daily\_price | PK id, FK order\_id, product\_id |
| `order_status_history` | Riwayat status pesanan (hanya tambah) | id, order\_id, from\_status, to\_status, source, changed\_by, reason, created\_at | PK id, FK order\_id, changed\_by |
| `payments` | Satu upaya pembayaran per pesanan | id, order\_id, method (QRIS, VA, SHOPEEPAY, NONE), channel (kode bank atau dompet), provider, provider\_ref, amount, status, payment\_payload (string QR, nomor VA, atau URL), expires\_at, paid\_at, attempt\_no, refund\_total | PK id, FK order\_id. Indeks unik parsial: satu payment aktif per order |
| `payment_transactions` | Log setiap interaksi dengan PG (hanya tambah) | id, payment\_id, event\_type, provider\_event\_id, status\_raw, amount, signature\_valid, payload\_json, process\_result, received\_at | PK id, FK payment\_id. UQ (provider, provider\_event\_id, event\_type) |
| `promotions` | Induk promosi dan diskon | id, name, type (PRODUCT\_DISCOUNT, VOUCHER, FREE\_SHIPPING\_THRESHOLD), value\_type, value, max\_discount, min\_subtotal, applies\_to\_method, valid\_from, valid\_until, is\_active, combinable | PK id |
| `promotion_products` | Produk atau kategori yang terkena promosi (many-to-many) | promotion\_id, product\_id | PK gabungan, FK keduanya |
| `vouchers` | Kode voucher | id, promotion\_id, code (UQ), quota\_total, quota\_used, per\_user\_limit, valid\_from, valid\_until, status | PK id, FK promotion\_id |
| `voucher_redemptions` | Pemakaian voucher | id, voucher\_id, order\_id (UQ), user\_or\_phone, status (HELD, USED, RELEASED), amount | PK id, FK voucher\_id, order\_id |
| `reviews` | Ulasan | id, order\_item\_id (UQ), user\_id, product\_id, rating (1 sampai 5), comment, status (TAMPIL, DISEMBUNYIKAN), admin\_reply, is\_testimonial | PK id, FK order\_item\_id, user\_id, product\_id |
| `delivery_methods`, `delivery_fee_rules`, `service_areas`, `couriers`, `delivery_addresses`, `deliveries`, `delivery_status_history`, `delivery_quotes` | Modul pengiriman | Atribut lengkap pada bagian 5A.11. Tabel `Delivery Settings` pada rancangan awal digantikan oleh `delivery_methods`, `delivery_fee_rules`, dan `service_areas` | Lihat 5A.11 |
| `store_settings` | Pengaturan toko (kunci dan nilai) | key (UQ), value (JSON), updated\_by. Isi: jam operasional, hari libur, status buka atau tutup, lead time, cutoff, kebijakan batal, tautan marketplace, batas waktu bayar | PK key |
| `content_blocks` | Banner, blok homepage, halaman kebijakan | id, type, title, body, image\_url, link, sort\_order, valid\_from, valid\_until, is\_active | PK id |
| `marketplace_clicks` | Klik pengalihan ShopeeFood dan GoFood | id, platform, source\_page, clicked\_at (tanpa data pribadi) | PK id |
| `notifications` | Antrean dan riwayat notifikasi | id, user\_id (nullable), channel, template, recipient, status, payload, sent\_at | PK id |
| `audit_logs` | Jejak audit perubahan (hanya tambah) | id, actor\_user\_id, entity, entity\_id, action, old\_value, new\_value, ip\_address, created\_at | PK id, FK actor\_user\_id |

### 9.4 Ringkasan Jenis Relasi

| Relasi | Jenis | Keterangan |
| --- | --- | --- |
| users ke customer\_profiles | One-to-one | Satu akun customer memiliki satu profil |
| users ke addresses | One-to-many | Banyak alamat tersimpan |
| categories ke products | One-to-many | Satu kategori utama per produk |
| products ke product\_images | One-to-many | Hingga lima foto |
| products dan tags | Many-to-many | Lewat `product_tags` |
| products dan promotions | Many-to-many | Lewat `promotion_products` |
| products ke inventory | One-to-many | Satu baris per tanggal |
| daily\_menus ke inventory | One-to-one (opsional) | Daily Menu mengonfigurasi baris inventory untuk tanggalnya |
| inventory ke stock\_movements | One-to-many | Riwayat lengkap |
| orders ke order\_items | One-to-many | Minimal satu item |
| orders ke payments | One-to-many | Beberapa upaya bayar (ganti metode), hanya satu aktif |
| payments ke payment\_transactions | One-to-many | Seluruh event PG |
| orders ke deliveries | One-to-one | Termasuk Pickup |
| vouchers ke voucher\_redemptions | One-to-many | Pemakaian per pesanan |
| order\_items ke reviews | One-to-one | Satu ulasan per produk per pesanan |

### 9.5 Pencegahan Duplikasi dan Penjagaan Riwayat Harga

| Kebutuhan | Cara |
| --- | --- |
| Harga pesanan lama tidak berubah | `order_items` menyimpan product\_name, base\_price, unit\_price, discount\_per\_unit saat checkout. Tidak ada rumus yang menghitung ulang dari `products` |
| Riwayat perubahan harga produk | Setiap perubahan `base_price` menulis `audit_logs` (nilai lama dan baru) |
| Alamat dan kurir pada pesanan lama | `delivery_addresses` dan `*_snapshot` di `deliveries` |
| Stok tidak ganda | Hanya `inventory` yang menyimpan angka stok. Daily Menu hanya konfigurasi |
| Nama kategori atau produk berubah | Pesanan lama tetap memakai snapshot, laporan memakai snapshot |
| Satu pembayaran aktif per pesanan | Indeks unik parsial pada `payments` |
| Pesanan ganda | UQ pada `orders.idempotency_key` dan `orders.order_number` |
| Webhook ganda | UQ pada `payment_transactions` (provider, provider\_event\_id, event\_type) |

### 9.6 Indeks dan Kinerja

| Tabel | Indeks yang disarankan |
| --- | --- |
| products | (category\_id, is\_active), pencarian teks pada name |
| inventory | UQ (product\_id, service\_date), (service\_date, status) |
| orders | (user\_id, created\_at), (status, service\_date), (customer\_phone), UQ order\_number, UQ tracking\_token |
| payments | (order\_id, status), (provider, provider\_ref), (status, expires\_at) untuk scheduler kedaluwarsa |
| deliveries | (status, scheduled\_pickup\_at) untuk antrean Belum Ada Kurir |
| stock\_movements | (inventory\_id, created\_at), (order\_id) |
| audit\_logs | (entity, entity\_id), (actor\_user\_id, created\_at) |

Paginasi memakai kunci (*keyset pagination*) untuk daftar besar seperti pesanan dan riwayat. Tabel log (audit, payment\_transactions, stock\_movements) dipartisi per bulan bila volume besar.

### 9.7 Retensi dan Pencadangan Data

| Data | Retensi usulan **\[KEPUTUSAN USAHA\]** |
| --- | --- |
| Pesanan, pembayaran, order\_items | Minimal sesuai kebutuhan pembukuan dan pajak yang berlaku, tidak dihapus |
| Payload webhook mentah | 12 bulan lalu diarsipkan |
| Keranjang kedaluwarsa | Dihapus setelah 7 hari tidak aktif |
| Akun yang meminta penghapusan | Profil dianonimkan, transaksi dipertahankan tanpa identitas langsung |
| Backup database | Harian, simpan 14 hari. Uji pemulihan minimal tiap kuartal |

---

## BAB X: BUSINESS RULES, VALIDASI, DAN KEAMANAN

### 10.1 Business Rules Inti

Nomor BR di bawah menjadi rujukan seluruh bab. Aturan khusus pengiriman (BR-D01 sampai BR-D22) berada di bagian 5A.12 dan berlaku penuh.

| Kode | Aturan | Penjelasan dan perilaku sistem |
| --- | --- | --- |
| BR-01 | Produk yang habis tidak dapat dipesan | Tombol nonaktif, validasi server menolak. Tampil label Habis |
| BR-02 | Stok tidak boleh negatif | Check constraint database dan reservasi bersyarat |
| BR-03 | Harga transaksi memakai snapshot saat checkout | Perubahan harga setelahnya tidak mengubah pesanan |
| BR-04 | Setiap pesanan memiliki nomor unik | Format `DR-YYMMDD-XXXXX`, batasan unik di database |
| BR-05 | Pembayaran harus terverifikasi sebelum pesanan diproses | Pesanan baru boleh DIKONFIRMASI setelah pembayaran BERHASIL (atau total Rp0). Verifikasi hanya dari webhook atau cek status server-ke-server |
| BR-06 | Transaksi tidak boleh diproses dua kali | Idempotency key, webhook idempoten, satu pembayaran aktif per pesanan |
| BR-07 | Voucher harus memenuhi ketentuan | Periode, kuota, minimal belanja, batas per customer, metode, kategori. Diperiksa ulang saat Buat Pesanan |
| BR-08 | Jadwal pesanan mengikuti jam operasional | Slot di luar jam, hari libur, melewati cutoff atau lead time ditolak. Jam operasional berasal dari Content atau Settings (satu sumber) |
| BR-09 | Pembatalan mengikuti kebijakan usaha bertingkat | Lihat tabel 10.2 |
| BR-10 | Stok diperbarui konsisten saat pesanan berhasil atau batal | RESERVE saat dibuat, COMMIT saat bayar, RELEASE saat batal atau kedaluwarsa sebelum bayar |
| BR-11 | Pengembalian stok setelah pembayaran atas keputusan admin | Pilihan: kembalikan stok (belum dimasak) atau tidak kembalikan (sudah diproduksi) |
| BR-12 | Menu harian memiliki tanggal berlaku dan kuota sendiri | Kuota per produk per tanggal di `inventory`. Tidak dapat diturunkan di bawah terjual plus ditahan |
| BR-13 | Satu pesanan hanya satu tanggal layanan | Keranjang dikelompokkan per tanggal, satu pesanan per tanggal |
| BR-14 | Reservasi stok kedaluwarsa otomatis | Scheduler melepas reservasi pesanan yang melewati `expires_at` |
| BR-15 | Harga, diskon, ongkir, dan total dihitung di server | Nilai dari browser diabaikan |
| BR-16 | Satu voucher per pesanan pada MVP | Kombinasi diskon dan gratis ongkir pada Phase 2 bila ditandai dapat digabung |
| BR-17 | Ulasan hanya untuk pesanan SELESAI | Satu ulasan per produk per pesanan, dalam batas waktu ulasan |
| BR-18 | Menu yang pernah terjual tidak dihapus | Hanya diarsipkan |
| BR-19 | Pesanan bernilai Rp0 tidak melalui payment gateway | Langsung PEMBAYARAN\_BERHASIL dengan metode NONE, tetap dicatat di `payments` |
| BR-20 | Data transaksi tidak boleh dihapus | Admin tidak punya fungsi hapus untuk pesanan dan pembayaran. Koreksi lewat status dan catatan |
| BR-21 | Perubahan penting wajib tercatat | Harga, stok, status, pembayaran, pengiriman, voucher, pengaturan masuk `audit_logs` |
| BR-22 | Perubahan status memakai pengecekan versi | Aksi pada versi lama ditolak dan halaman dimuat ulang |
| BR-23 | Batas jumlah pesan | Minimal dan maksimal per produk dan per pesanan sesuai pengaturan |
| BR-24 | Toko tutup atau pause menghentikan checkout | Keranjang tetap tersimpan, customer dapat memilih jadwal berikutnya |
| BR-25 | Kapasitas slot dihormati | Slot yang penuh tidak dapat dipilih. Kapasitas dihitung dari pesanan aktif pada slot |
| BR-26 | Data pribadi diminimalkan dan dapat dianonimkan | Hanya data yang dibutuhkan transaksi. Permintaan hapus data menganonimkan profil |
| BR-27 | Akun admin dilindungi | Kata sandi kuat, pembatasan percobaan, 2FA untuk Owner, sesi dibatasi waktu |
| BR-28 | Refund melewati batas memerlukan persetujuan Owner | Batas nilai ditetapkan Owner **\[KEPUTUSAN USAHA\]** |
| BR-29 | Teks bebas dari customer disanitasi | Catatan, alamat, dan ulasan hanya teks biasa, keluaran di-escape |
| BR-30 | Notifikasi tidak memuat data sensitif berlebih | Tanpa kata sandi, kode rahasia, atau alamat lengkap pada kanal yang tidak aman |

### 10.2 Kebijakan Pembatalan Bertingkat (Rinci BR-09)

Nilai pada tabel adalah usulan **\[KEPUTUSAN USAHA\]**. Struktur aturan wajib tetap.

| Kondisi pesanan | Siapa boleh membatalkan | Perlakuan dana | Perlakuan stok |
| --- | --- | --- | --- |
| MENUNGGU\_PEMBAYARAN | Customer atau sistem | Tidak ada dana | RELEASE |
| Sudah bayar, sebelum DIPROSES | Customer dalam batas waktu (pre-order: paling lambat H-1 pukul tertentu) atau admin | Refund penuh | RETURN |
| DIPROSES (sedang dimasak) | Admin dengan persetujuan Owner | Tanpa refund atau refund sebagian | Tidak dikembalikan |
| DIKIRIM atau sesudahnya | Tidak dapat dibatalkan | Ditangani sebagai komplain (makanan salah, rusak, tidak sampai) | Tidak berlaku |
| Gagal kirim akibat alamat atau penerima | Admin | Mengikuti kebijakan pengiriman gagal | Tidak dikembalikan |
| Kesalahan dari usaha (menu habis, kapasitas penuh) | Admin | Refund penuh termasuk ongkir | Sesuai kondisi |

Kebijakan tampil di footer dan wajib dicentang saat checkout (5.5).

### 10.3 Validasi Input Utama

| Data | Aturan |
| --- | --- |
| Nomor telepon | Format Indonesia, dinormalkan ke 62..., panjang 10 sampai 14 digit |
| Email | Format valid, huruf kecil |
| Nama | 2 sampai 60 karakter, tanpa tag |
| Alamat | 10 sampai 250 karakter |
| Catatan makanan | Maks 150 karakter. Catatan pesanan maks 200. Catatan kurir maks 200 |
| Jumlah | Bilangan bulat, minimal 1, maksimal sesuai BR-23 |
| Harga | Bilangan bulat lebih dari 0, maksimal batas wajar yang diatur |
| Kode voucher | Alfanumerik tanpa spasi, tidak peka huruf besar kecil |
| Foto | JPG, PNG, atau WebP, maks 2 MB, diperiksa tipe sebenarnya (bukan hanya ekstensi), dikompres di server |
| Tanggal dan jam | Tidak di masa lalu, dalam batas pre-order, sesuai jam operasional |
| Rating | Bilangan bulat 1 sampai 5 |

Validasi dilakukan **dua kali**: di frontend untuk kenyamanan, dan di backend sebagai penentu.

### 10.4 Keamanan Aplikasi

| Area | Kontrol |
| --- | --- |
| Autentikasi | Password di-hash dengan algoritma modern (bcrypt atau argon2), pembatasan percobaan, token sesi aman (HttpOnly, Secure, SameSite), 2FA untuk Owner |
| Otorisasi | Pemeriksaan peran dan kepemilikan data di server pada setiap permintaan (RBAC). Customer hanya dapat mengakses pesanan miliknya. Mencegah akses langsung lewat tebakan ID (IDOR) |
| Injeksi | Kueri berparameter, tidak ada SQL dari input |
| XSS | Escape keluaran, sanitasi teks bebas, Content Security Policy |
| CSRF | Token CSRF atau SameSite untuk permintaan yang mengubah data |
| Pembatasan laju | Login, pencarian pesanan, pembuatan pesanan, voucher, dan webhook |
| Unggahan berkas | Validasi tipe dan ukuran, nama berkas diacak, disimpan di penyimpanan objek, tanpa eksekusi |
| Transport | HTTPS wajib, HSTS, header keamanan standar |
| Rahasia | Kunci API di variabel lingkungan atau pengelola rahasia, tidak masuk repositori, dirotasi berkala |
| Pembayaran | Lihat 5.12. Webhook diverifikasi, nominal dicek, tanpa data kartu |
| Tautan pelacakan guest | Token acak panjang, tidak berurutan |
| Log dan pemantauan | Log terstruktur tanpa data sensitif, peringatan anomali |
| Pencadangan | Terenkripsi, tersimpan terpisah, diuji pulih |
| Ketergantungan | Pembaruan pustaka dan pemindaian kerentanan rutin |
| Pelindungan data pribadi | Hanya data seperlunya, akses berdasarkan peran, kebijakan privasi di footer. Kepatuhan terhadap ketentuan pelindungan data pribadi yang berlaku perlu ditinjau oleh pihak yang kompeten **\[KEPUTUSAN USAHA\]** |

### 10.5 Penanganan Kegagalan Sistem

| Kegagalan | Dampak | Penanganan |
| --- | --- | --- |
| Payment gateway tidak merespons | Pembayaran tidak bisa dibuat | Pesan ramah, Coba Lagi, metode lain, antrean pengecekan status |
| Webhook tidak sampai | Status tidak berubah | Job pengecekan status ke PG, rekonsiliasi harian |
| Penyedia kurir gagal | Booking tidak terbuat | Peringatan admin, coba ulang, kurir internal, atau mode manual |
| Database lambat | Checkout tertunda | Batas waktu, antrean permintaan, pemantauan |
| Antrean job menumpuk | Notifikasi terlambat | Peringatan, skala pekerja |
| Server mati saat checkout | Pesanan setengah jadi | Transaksi database atomik. Idempotency key memungkinkan percobaan ulang aman |
| Layanan peta atau geocoding gagal | Koordinat tidak tersedia | Pin manual, estimasi tarif zona |
| Salah input harga atau stok oleh admin | Kerugian | Batas wajar dan konfirmasi untuk perubahan besar, audit log, pemulihan dari riwayat |

---

## BAB XI: UI/UX DAN DESIGN SYSTEM

### 11.1 Identitas Visual

Karakter: modern, minimalis, feminin, hangat, bersih, dan terpercaya sebagai usaha masakan rumahan yang profesional. Foto makanan menjadi pusat perhatian, warna berfungsi sebagai pendukung. Desain tidak meniru merek aplikasi lain.

### 11.2 Palet Warna

| Peran | Nama | HEX | Penggunaan |
| --- | --- | --- | --- |
| Latar utama | White | `#FFFFFF` | Kartu, form, area baca |
| Latar hangat | Cream | `#FFF6EC` | Latar halaman, section selang-seling |
| Aksen lembut | Soft Pink | `#F9DDE2` | Latar banner, chip aktif, hover lembut |
| Merek | Dusty Pink | `#D4A0AE` | Ilustrasi, garis dekoratif, ikon aksen. Bukan untuk teks kecil |
| Aksi utama | Dusty Pink Deep | `#A8566B` | Tombol utama, tautan aksi, fokus |
| Aksi utama (hover) | Dusty Pink Darker | `#8F4458` | Hover dan tekan tombol utama |
| Teks utama | Dark Brown | `#4A3228` | Teks isi dan judul |
| Teks pendukung | Brown Muted | `#7A6259` | Keterangan, placeholder |
| Garis | Line | `#EBD9D0` | Pembatas, border input |
| Sukses | Green | `#2F7A5A` | Pembayaran berhasil, selesai |
| Peringatan | Amber BG `#FBE3B0` dengan teks Dark Brown |  | Stok menipis, perlu tindakan |
| Galat | Red | `#B3261E` | Gagal, validasi |
| Netral latar admin | Blush Gray | `#FBF4F2` | Latar admin dashboard |

**Kontras.** Perhitungan awal menunjukkan teks Dark Brown pada White, Cream, dan Soft Pink serta teks putih pada Dusty Pink Deep memenuhi target kontras WCAG AA (4,5:1). Dusty Pink `#D4A0AE` tidak dipakai sebagai warna teks kecil atau latar tombol dengan teks putih. Seluruh pasangan warna **wajib diverifikasi ulang dengan alat pengukur kontras** saat desain final.

**Token desain (acuan frontend):**

```css
:root {
  --color-white: #FFFFFF;
  --color-cream: #FFF6EC;
  --color-soft-pink: #F9DDE2;
  --color-dusty-pink: #D4A0AE;
  --color-primary: #A8566B;
  --color-primary-hover: #8F4458;
  --color-text: #4A3228;
  --color-text-muted: #7A6259;
  --color-line: #EBD9D0;
  --color-success: #2F7A5A;
  --color-warning-bg: #FBE3B0;
  --color-error: #B3261E;
  --radius-card: 14px;
  --radius-pill: 999px;
  --shadow-card: 0 2px 10px rgba(74, 50, 40, 0.08);
  --space-unit: 4px;
}
```

### 11.3 Tipografi

| Elemen | Ketentuan |
| --- | --- |
| Keluarga huruf | Maksimal dua keluarga. Judul: huruf serif lembut atau sans bersudut bulat yang hangat. Isi: sans-serif mudah dibaca. Pilihan khusus ditentukan desainer, dengan susunan cadangan font sistem |
| Performa font | Self-host, subset Latin, `font-display: swap`, maksimal tiga bobot |
| Skala ukuran (mobile / desktop) | H1 28 / 40, H2 22 / 30, H3 18 / 22, isi 16 / 16, keterangan 13 / 14 |
| Tinggi baris | 1,5 untuk isi, 1,25 untuk judul |
| Panjang baris | Maksimal sekitar 70 karakter pada teks panjang |
| Angka harga | Berat lebih tebal, format `Rp35.000` dengan pemisah titik |

### 11.4 Grid, Jarak, dan Responsif

| Aspek | Ketentuan |
| --- | --- |
| Satuan jarak | Kelipatan 4 px. Jarak umum 8, 12, 16, 24, 32 |
| Sudut | Kartu 14 px, input 10 px, tombol dan chip berbentuk pil |
| Ukuran sentuh | Minimal 44 x 44 px untuk semua elemen interaktif |

| Perangkat | Lebar | Kolom customer | Perilaku utama |
| --- | --- | --- | --- |
| Mobile | di bawah 640 px | Daftar 1 kolom atau grid 2 kolom untuk kartu kecil | Navigasi bawah, mini-cart mengambang, checkout satu kolom |
| Tablet | 640 sampai 1023 px | Grid 3 kolom | Navigasi atas dengan ikon, ringkasan pesanan di sisi pada checkout |
| Desktop | 1024 px ke atas | Grid 4 kolom, lebar isi maksimal sekitar 1200 px | Navigasi atas penuh, checkout dua kolom (form dan ringkasan) |

Admin Dashboard dirancang **desktop-first**. Tablet menjadi mode kerja dapur dengan sidebar yang dapat dilipat. Mobile admin difokuskan pada tindakan cepat: menerima notifikasi, mengonfirmasi pesanan, mengubah status, dan menutup menu yang habis.

### 11.5 Konsistensi dan Perbedaan Customer versus Admin

| Aspek | Customer Website | Admin Dashboard |
| --- | --- | --- |
| Warna dan komponen dasar | Sama (token, tombol, input, badge) | Sama |
| Latar | Cream dan White, foto besar | Blush Gray, kartu putih, padat informasi |
| Navigasi | Bar atas, navigasi bawah di mobile | Sidebar kiri dengan grup modul, bar atas berisi pencarian dan notifikasi |
| Kepadatan | Lapang, fokus gambar | Lebih rapat, fokus tabel dan data |
| Bahasa | Hangat dan ramah | Ringkas dan operasional |
| Tujuan interaksi | Memesan cepat | Memproses banyak data dengan efisien |
| Perangkat utama | Mobile | Desktop dan tablet |

### 11.6 Komponen

**Tombol**

| Varian | Tampilan | Pemakaian |
| --- | --- | --- |
| Primary | Latar Dusty Pink Deep, teks putih, pil | Satu aksi utama per layar: Pesan, Bayar, Simpan |
| Secondary | Latar putih, border Dusty Pink Deep, teks sama | Aksi pendukung |
| Ghost | Tanpa latar, teks Dusty Pink Deep | Aksi ringan |
| Danger | Latar Red, teks putih | Hapus, batalkan (selalu lewat konfirmasi) |
| State | Default, hover, tekan, fokus (cincin 2 px terlihat jelas), nonaktif (kontras diturunkan, kursor tidak diizinkan), loading (spinner dan teks tetap) | Semua varian |

**Input field**

| Aspek | Ketentuan |
| --- | --- |
| Struktur | Label di atas (bukan hanya placeholder), bantuan singkat di bawah, pesan galat di bawah dengan warna Red dan ikon |
| Ukuran | Tinggi 44 px, teks 16 px (mencegah zoom otomatis di iOS) |
| Tipe papan ketik | Nomor telepon memakai papan angka. Email memakai papan email |
| Validasi | Saat meninggalkan kolom (blur) dan saat kirim. Pesan menjelaskan solusi, misalnya "Nomor WhatsApp harus diawali 08 atau +62" |
| Stepper jumlah | Tombol minus dan plus 44 px, angka di tengah, batas min dan maks |

**Product card**

| Bagian | Isi |
| --- | --- |
| Gambar | Rasio 4:3, WebP, lazy-load, placeholder warna Soft Pink |
| Label | Pojok kiri atas: Baru, Best Seller, Promo. Pojok kanan atas: Habis atau Sisa X |
| Isi | Nama (maks 2 baris), deskripsi satu baris, rating, harga (harga coret bila diskon) |
| Aksi | Tombol + yang berubah menjadi stepper setelah ditekan. Kartu produk habis: redup, tombol nonaktif |
| Varian | Kartu grid (katalog) dan kartu daftar horizontal (hasil pencarian dan keranjang) |

**Navigasi customer**

| Perangkat | Pola |
| --- | --- |
| Mobile | Bar atas ringkas (logo, pencarian, keranjang). Bar bawah lima item: Beranda, Menu, Keranjang, Pesanan, Akun. Chip kategori menempel di bawah bar atas |
| Tablet dan desktop | Bar atas dengan menu teks, pencarian, ikon keranjang dengan lencana jumlah, tombol Masuk atau menu Akun |
| Global | Status toko (Buka sampai 20.00 atau Tutup) selalu terlihat |

**Shopping cart**

| Elemen | Ketentuan |
| --- | --- |
| Mini-cart (mobile) | Bilah mengambang di atas navigasi bawah: jumlah item, total sementara, tombol Lihat Keranjang. Muncul saat keranjang tidak kosong |
| Halaman keranjang | Grup per tanggal layanan, baris item dengan foto kecil, stepper, catatan yang dapat disunting, tombol hapus. Panel voucher. Rincian harga. Tombol Checkout menempel di bawah pada mobile |
| Peringatan | Baris bermasalah (habis, harga berubah) diberi latar Amber dengan penjelasan dan aksi |
| Keranjang kosong | Ilustrasi sederhana, ajakan Lihat Menu Hari Ini |

**Checkout interface**

| Elemen | Ketentuan |
| --- | --- |
| Struktur | Satu halaman dengan bagian berurutan yang dapat dilipat: Penerimaan, Data, Jadwal, Voucher, Pembayaran. Penanda kemajuan jelas |
| Kartu metode penerimaan | Pilihan berupa kartu radio besar dengan biaya dan estimasi (5A.3) |
| Ringkasan | Pada desktop di kolom kanan menempel. Pada mobile berupa lembar ringkas yang dapat dibuka dengan total selalu terlihat |
| Tombol utama | Buat Pesanan dan Bayar, menampilkan total. Dinonaktifkan setelah klik |
| Guest checkout | Hanya nama dan nomor WhatsApp wajib. Opsi daftar muncul setelah pesanan selesai, bukan di tengah proses |

**Payment interface**

| Layar | Elemen |
| --- | --- |
| Pilih metode | Daftar QRIS, Virtual Account (pilih bank), ShopeePay (bila aktif), masing-masing dengan logo dan ringkasan langkah |
| QRIS | Gambar QR besar, nominal, hitung mundur, tombol Simpan QR, petunjuk tiga langkah, tombol Cek Status dan Ganti Metode |
| Virtual Account | Nama bank, nomor VA dengan tombol Salin, nominal tepat dengan tombol Salin, batas waktu, panduan per bank yang dapat dibuka |
| Hasil | Halaman sukses dengan ringkasan pesanan dan tombol Lacak Pesanan. Halaman gagal dengan penyebab dan tombol Coba Lagi |
| Bantuan | Tombol Hubungi via WhatsApp selalu tersedia |

**Admin sidebar**

| Aspek | Ketentuan |
| --- | --- |
| Grup | Operasional (Dashboard, Pesanan, Pengiriman, Today's Menu, Inventory), Katalog (Menu, Kategori, New Arrivals, Best Seller), Pemasaran (Promosi, Konten, Ulasan), Keuangan (Pembayaran, Laporan), Pelanggan, Pengaturan |
| Perilaku | Dapat dilipat menjadi ikon, item aktif diberi latar Soft Pink dan aksen Dusty Pink Deep. Lencana jumlah pada Pesanan Baru dan Belum Ada Kurir |
| Hak akses | Item yang tidak berhak disembunyikan, bukan hanya dinonaktifkan |

**Dashboard cards**

| Aspek | Ketentuan |
| --- | --- |
| Kartu angka | Judul, angka besar, perubahan dibanding periode lalu (panah dan persen), tautan lihat detail |
| Kartu peringatan | Latar Amber atau Red lembut, jumlah, aksi langsung |
| Grafik | Garis untuk tren, batang untuk perbandingan. Warna mengikuti palet. Memuat data bertahap dan tidak menghalangi halaman |

**Table management**

| Aspek | Ketentuan |
| --- | --- |
| Bar atas tabel | Pencarian, filter, rentang tanggal, tombol ekspor, tombol tambah |
| Tabel | Header menempel, baris dapat diklik untuk detail, kolom dapat diurutkan, aksi baris di menu titik tiga |
| Aksi massal | Pilih beberapa baris untuk aksi seperti sembunyikan atau nonaktifkan |
| Paginasi | Sisi server, 20 baris default, pilihan 50 dan 100 |
| Responsif | Pada layar sempit, tabel menjadi daftar kartu atau digulir horizontal di dalam wadahnya sendiri |
| Status | Badge berwarna (tabel 11.7) |

**Modal dan confirmation dialog**

| Jenis | Pemakaian | Perilaku |
| --- | --- | --- |
| Modal formulir | Tambah atau ubah data singkat | Fokus masuk ke modal, Esc menutup, tombol Simpan dan Batal |
| Dialog konfirmasi | Hapus, batalkan, ubah status akhir, ubah harga massal | Menjelaskan akibat, tombol utama berlabel aksi (misalnya "Batalkan Pesanan"), bukan hanya Ya atau Tidak. Aksi berisiko meminta alasan |
| Lembar bawah (bottom sheet) | Mobile: filter, pilih voucher, ringkasan | Dapat ditarik turun untuk menutup |
| Toast | Umpan balik singkat (tersimpan, gagal) | Hilang otomatis, dapat dibaca pembaca layar |

### 11.7 Warna Status

| Status | Label | Warna badge |
| --- | --- | --- |
| MENUNGGU\_PEMBAYARAN | Menunggu Pembayaran | Amber |
| PEMBAYARAN\_BERHASIL, DIKONFIRMASI | Diterima, Dikonfirmasi | Soft Pink dengan teks Dark Brown |
| DIPROSES | Sedang Dimasak | Cream dengan border Dusty Pink Deep |
| SIAP\_DIAMBIL, DIKIRIM | Siap Diambil, Dalam Pengiriman | Dusty Pink Deep dengan teks putih |
| SELESAI | Selesai | Green |
| DIBATALKAN, KEDALUWARSA, TIDAK\_DIAMBIL | Dibatalkan, Kedaluwarsa, Tidak Diambil | Red lembut |
| Pengiriman FAILED, MISMATCH | Bermasalah | Red |

Status tidak hanya dibedakan oleh warna: setiap badge memiliki teks label dan ikon agar tetap jelas bagi pengguna buta warna.

### 11.8 Pola Interaksi dan Keadaan Antarmuka

| Keadaan | Ketentuan |
| --- | --- |
| Loading | Skeleton yang menyerupai tata letak akhir, bukan spinner layar penuh |
| Kosong | Ilustrasi ringan, penjelasan, dan satu aksi |
| Galat | Bahasa manusia, penyebab, dan solusi. Tidak menampilkan kode teknis kepada customer |
| Offline atau jaringan lambat | Pesan ramah dan percobaan ulang. Keranjang tetap tersimpan |
| Sukses | Umpan balik singkat dan jelas |
| Gerak | Transisi 150 sampai 250 ms, dihormati pengaturan *reduce motion* |
| Gambar | Foto makanan nyata, pencahayaan hangat, latar bersih. Teks alternatif untuk setiap gambar |
| Aksesibilitas | Kontras AA, fokus keyboard terlihat, label form, ukuran sentuh 44 px, struktur judul benar, dapat dipakai dengan pembaca layar |
| Bahasa | Bahasa Indonesia sederhana dan konsisten. Rupiah ditulis `Rp35.000`. Tanggal ditulis "Sabtu, 28 November 2026" |

### 11.9 Ringkasan Layar Kunci

| Layar | Susunan (mobile) |
| --- | --- |
| Homepage | Bar atas dan status toko, hero dengan tombol Pesan, chip kategori, Menu Hari Ini (kartu bergulir), banner promo, Menu Terbaru, Best Seller, testimoni, info usaha, footer. Mini-cart dan navigasi bawah |
| Katalog | Pencarian, chip kategori menempel, filter dan urutan sebagai lembar bawah, grid kartu, muat bertahap |
| Detail menu | Galeri foto, nama dan harga, label, deskripsi, tanggal dan jumlah, catatan, tombol Tambah ke Keranjang menempel di bawah |
| Keranjang | Grup per tanggal, item, voucher, rincian harga, tombol Checkout menempel |
| Checkout | Bagian berurutan, ringkasan, tombol Buat Pesanan dan Bayar |
| Pembayaran | QR atau VA, hitung mundur, bantuan |
| Lacak pesanan | Status besar di atas, timeline, ringkasan, info kurir atau kode pickup, bantuan |
| Admin Pesanan | Tab status, daftar atau papan kartu, panel detail di sisi dengan aksi status |
| Admin Tampilan Dapur | Daftar per slot waktu, total porsi per menu, tombol Mulai Masak per pesanan |

---

## BAB XII: PRIORITAS PENGEMBANGAN DAN ROADMAP IMPLEMENTASI

### 12.1 Dasar Penentuan Prioritas

Sebuah fitur masuk **MVP** bila tanpa fitur itu pelanggan tidak dapat memesan dan membayar dengan aman, atau admin tidak dapat memenuhi pesanan dengan benar. Fitur yang menambah kenyamanan, pertumbuhan, atau otomatisasi masuk fase berikutnya.

### 12.2 MVP (Peluncuran Awal)

| Fitur | Alasan wajib | Ketergantungan |
| --- | --- | --- |
| Akun admin, peran Owner dan Admin, autentikasi | Dasar keamanan | Tidak ada |
| Kategori dan Menu Management dengan foto | Tanpa menu tidak ada yang dijual | Autentikasi |
| Today's Menu dan Inventory terpadu (kuota per tanggal) | Inti model jualan masakan rumahan | Menu |
| Homepage, katalog, pencarian dasar, detail menu | Customer menemukan produk | Menu, Today's Menu |
| Keranjang dengan validasi stok | Alur pesan | Katalog, Inventory |
| Checkout (guest dan akun), jadwal, jam operasional | Membuat pesanan | Keranjang, Settings |
| Metode penerimaan: Pickup, Kurir Internal, GoSend manual | Penerimaan pesanan | Checkout, Delivery Management dasar |
| Ongkir berbasis zona atau tarif tetap | Biaya kirim | Area layanan |
| Voucher dasar (satu per pesanan) | Pemasaran minimal | Checkout |
| Payment gateway: QRIS dan Virtual Account, webhook, idempotensi, kedaluwarsa | Pembayaran aman | Verifikasi PG, Order |
| Pesanan dan status (state machine), Order Management, Tampilan Dapur | Memenuhi pesanan | Pembayaran |
| Order tracking customer | Transparansi | Status |
| Delivery Management dasar: antrean belum ada kurir, input manual, status | Mengelola pengiriman | Order |
| Tautan ShopeeFood dan GoFood | Kanal alternatif murah | Content |
| Akun customer dasar: profil, alamat, riwayat | Kenyamanan inti | Auth |
| Payment Management: daftar, antrean pengecualian | Menangani kasus bermasalah | Pembayaran |
| Dashboard dasar dan laporan penjualan sederhana | Keputusan harian | Order, Payment |
| Content Management dasar (banner, jam, kontak) dan Settings | Mengatur toko | Tidak ada |
| Saklar Toko Buka/Tutup | Mengendalikan beban | Settings |
| Audit log, backup, pemantauan galat | Keamanan dan ketahanan | Tidak ada |

### 12.3 Phase 2 (Pengembangan Lanjutan)

| Fitur | Alasan | Ketergantungan |
| --- | --- | --- |
| ShopeePay | Menambah pilihan bayar, bergantung dukungan PG | Verifikasi PG |
| Review dan rating, moderasi | Kepercayaan sosial | Pesanan SELESAI |
| Invoice PDF, Pesan Lagi | Kenyamanan pelanggan tetap | Riwayat |
| Voucher lanjutan (gabung diskon dan gratis ongkir, voucher terbaik otomatis, voucher customer baru) | Pertumbuhan | Voucher dasar |
| Best Seller otomatis dan New Arrivals otomatis | Konten homepage hidup | Data penjualan |
| Tarif ongkir berbasis jarak dan peta | Ongkir lebih adil | Koordinat alamat |
| GoSend API dan Pengiriman Shopee (jika terverifikasi) | Mengurangi kerja manual | Verifikasi 5A.2 |
| Notifikasi WhatsApp otomatis (jika terverifikasi) | Komunikasi lebih baik | Penyedia resmi |
| Pesanan manual oleh admin | Pesanan dari chat | Order |
| Sales Analytics lengkap, ekspor | Pengambilan keputusan | Data cukup |
| Rekonsiliasi otomatis | Kontrol keuangan | Data PG |
| Push realtime status pesanan | Pengalaman lebih baik | Order Tracking |
| Pencarian dengan saran, rekomendasi bersama | Konversi | Katalog |

### 12.4 Phase 3 (Integrasi dan Otomatisasi)

| Fitur | Alasan | Ketergantungan |
| --- | --- | --- |
| Tracking posisi kurir waktu nyata | Transparansi pengantaran | API kurir menyediakan |
| Penugasan kurir otomatis dan optimasi rute | Efisiensi | Kurir internal banyak |
| Langganan katering mingguan atau berulang | Pendapatan berulang | Payment tokenisasi atau pengingat |
| Program loyalitas dan poin | Retensi | Customer dan Order |
| Pemberitahuan "stok kembali" | Konversi | Inventory |
| Impor penjualan marketplace untuk analitik gabungan | Gambaran penuh | Laporan platform |
| Integrasi akuntansi | Pembukuan | Laporan |
| Multi-cabang atau multi-dapur | Skala | Arsitektur modul |

### 12.5 Peta Ketergantungan

```mermaid
flowchart LR
    AUTH[Autentikasi dan peran] --> MENU[Menu dan Kategori]
    MENU --> INV[Inventory dan Today's Menu]
    INV --> CAT[Katalog dan Homepage]
    CAT --> CART[Keranjang]
    SET[Settings dan Area Layanan] --> CHK[Checkout]
    CART --> CHK
    CHK --> PAYM[Payment Gateway dan Webhook]
    CHK --> DLV[Delivery dasar]
    PAYM --> ORD[Order Management dan Tracking]
    DLV --> ORD
    ORD --> RPT[Dashboard dan Laporan]
    ORD --> REV[Review Phase 2]
    PAYM --> REC[Rekonsiliasi Phase 2]
    DLV --> API[Integrasi kurir API Phase 2]
```

### 12.6 Roadmap Implementasi (Usulan)

Durasi bergantung ukuran tim dan keputusan terbuka. Angka di bawah adalah perkiraan awal untuk tim kecil (dua sampai empat orang) dan harus dikonfirmasi setelah estimasi teknis.

| Tahap | Perkiraan | Isi | Keluaran |
| --- | --- | --- | --- |
| 0. Persiapan | 1 sampai 2 minggu | Menutup keputusan terbuka, verifikasi PG dan kurir, memilih penyedia, desain sistem dan prototipe | Keputusan tertulis, prototipe disetujui |
| 1. Fondasi | 2 minggu | Repositori, lingkungan, autentikasi, peran, database dan migrasi, CI sederhana, token desain, komponen dasar | Kerangka siap |
| 2. Katalog dan stok | 2 sampai 3 minggu | Menu, kategori, Today's Menu, Inventory, katalog, homepage, detail | Customer dapat melihat menu |
| 3. Pesanan dan pembayaran | 3 sampai 4 minggu | Keranjang, checkout, pesanan, state machine, integrasi PG sandbox, webhook, kedaluwarsa | Alur bayar berjalan di sandbox |
| 4. Pengiriman dan operasional | 2 sampai 3 minggu | Metode penerimaan, ongkir, Delivery Management, Order Management, Tampilan Dapur, tracking | Pesanan dapat dipenuhi |
| 5. Pengerasan | 2 minggu | Uji beban, keamanan, aksesibilitas, optimasi performa, audit log, backup, dokumentasi | Siap produksi |
| 6. Uji terbatas | 1 sampai 2 minggu | Uji dengan pesanan nyata terbatas (teman dan pelanggan setia), kredensial produksi, pemantauan | Daftar perbaikan |
| 7. Peluncuran | 1 minggu | Pembukaan bertahap, pendampingan admin | Go-live |
| 8. Phase 2 | Berkelanjutan | Sesuai 12.3 berdasarkan data pemakaian |  |

### 12.7 Kriteria Selesai MVP dan Pengujian

| Area | Kriteria |
| --- | --- |
| Fungsional | Seluruh alur 7.2 sampai 7.11 berjalan pada skenario normal dan gagal |
| Stok | Uji persaingan: 50 permintaan bersamaan untuk 10 porsi terakhir menghasilkan tepat 10 pesanan berhasil dan tidak ada stok negatif |
| Pembayaran | Webhook ganda, webhook terlambat, nominal salah, signature salah, dan pembayaran terlambat tertangani sesuai 5.10 dan 5.11 |
| Perhitungan | Simulasi 5.8 dan 5A.4 menghasilkan angka identik. Pembulatan diuji |
| Keamanan | Pemeriksaan OWASP dasar, uji akses antar-pengguna (IDOR), uji unggahan |
| Performa | Memenuhi anggaran 5B.4 |
| Aksesibilitas dan responsif | Lolos pada ukuran 360 px, 768 px, dan 1280 px, serta uji keyboard |
| Operasional | Backup dan pemulihan diuji. Peringatan galat aktif |
| Pengguna | Uji coba dengan beberapa calon customer dan admin sebenarnya, perbaikan temuan utama |

### 12.8 Risiko Utama dan Mitigasi

| Risiko | Dampak | Mitigasi |
| --- | --- | --- |
| Dukungan PG atau kurir tidak sesuai asumsi | Jadwal dan fitur berubah | Verifikasi di Tahap 0, arsitektur adaptor, jalur manual |
| Overselling saat ramai | Kecewa pelanggan | Reservasi atomik di database, uji persaingan |
| Pembayaran tidak sinkron | Uang masuk tapi pesanan tidak jalan | Webhook idempoten, cek status cadangan, rekonsiliasi |
| Dapur kewalahan | Pesanan telat | Kapasitas slot, pause pesanan, cutoff |
| Admin salah input | Kerugian | Konfirmasi, batas wajar, audit |
| Kurir tidak ditemukan | Pesanan telat | Antrean peringatan, cadangan kurir internal |
| Cakupan membengkak | Keterlambatan | Disiplin MVP, tinjauan perubahan |

---

## BAB XIII: KESIMPULAN DAN REKOMENDASI PENGEMBANGAN

### 13.1 Kesimpulan

Dokumen ini menetapkan sistem pemesanan makanan rumahan dengan dua bagian (Customer Website dan Admin Dashboard) yang memiliki alur konsisten dari katalog sampai selesai: keranjang tidak menahan stok, pesanan menahan stok, pembayaran terverifikasi mengunci stok, dan pembatalan atau kedaluwarsa melepaskannya. Satu state machine, satu tabel stok, satu aturan harga snapshot, dan satu sumber kebenaran status pembayaran menjaga agar tidak ada kontradiksi antar modul. Modul pengiriman memisahkan dengan tegas kurir (GoSend, kurir internal, layanan Shopee bila terverifikasi) dari marketplace (GoFood, ShopeeFood), dan menyediakan jalur manual yang aman bila API belum tersedia.

### 13.2 Rekomendasi Pengembangan

| No | Rekomendasi | Alasan |
| --- | --- | --- |
| 1 | Mulai dari MVP 12.2 dan luncurkan terbatas | Belajar dari pesanan nyata sebelum menambah fitur |
| 2 | Selesaikan verifikasi PG dan kurir sebelum menulis kode terkait | Hindari bangun ulang |
| 3 | Bangun lapisan adaptor untuk PG, kurir, dan notifikasi | Penyedia dapat diganti tanpa mengubah inti |
| 4 | Jadikan reservasi stok dan webhook idempoten sebagai tugas pertama yang diuji ketat | Risiko terbesar ada di sini |
| 5 | Pertahankan modular monolith sampai ada data yang membuktikan perlu dipecah | Lebih ringan dan murah dioperasikan |
| 6 | Terapkan anggaran kinerja sejak awal dan ukur di setiap rilis | Performa lebih murah dijaga daripada diperbaiki |
| 7 | Rancang prototipe kunci (homepage, checkout, pembayaran, Tampilan Dapur) dan uji ke pengguna nyata sebelum build penuh | Mengurangi perubahan mahal |
| 8 | Pantau metrik: konversi keranjang ke bayar, pembayaran gagal, waktu proses dapur, keterlambatan pengiriman | Dasar keputusan Phase 2 |
| 9 | Tinjau aspek hukum (pelindungan data, syarat dan kebijakan, perizinan usaha pangan) dengan pihak kompeten | Di luar cakupan teknis dokumen ini |

### 13.3 Keputusan Usaha yang Harus Ditutup Sebelum Build

Setiap butir diberi nilai usulan dalam dokumen. Pemilik menyetujui atau mengganti.

| No | Keputusan | Usulan | Bagian |
| --- | --- | --- | --- |
| 1 | Guest checkout diizinkan | Ya, dengan nomor WhatsApp wajib | 3.1 |
| 2 | Moderasi ulasan | Tampil langsung, admin dapat menyembunyikan | 4.7 |
| 3 | Batas waktu memberi ulasan | 14 hari | 4.7 |
| 4 | Batas waktu bayar | QRIS 30 menit, VA 60 menit | 5.9 |
| 5 | Lead time dan batas pre-order | 3 jam, 24 jam untuk pre-order, maks 7 hari | 5.5 |
| 6 | Biaya layanan PG dan pajak | Ditanggung usaha, harga tampil final | 5.4 |
| 7 | Voucher dapat digabung | Satu voucher per pesanan di MVP | 5.4 |
| 8 | Selisih ongkir aktual dengan yang ditagih | Ditanggung usaha di MVP | 5A.4 |
| 9 | Jeda pemesanan kurir sebelum makanan siap | 15 sampai 20 menit | 5A.7 |
| 10 | Batas waktu pickup tidak diambil | 2 jam setelah slot berakhir | 5A.6 |
| 11 | Konfirmasi pesanan otomatis atau manual | Manual dengan target 10 menit, opsi otomatis | 7.1 |
| 12 | Kebijakan pembatalan dan refund | Tabel 10.2 | 10.2 |
| 13 | Batas nilai refund yang butuh persetujuan Owner | Ditetapkan Owner | BR-28 |
| 14 | Retensi data | Tabel 9.7 | 9.7 |
| 15 | Jam operasional, hari libur, kapasitas slot | Ditetapkan usaha | 5.5 |

### 13.4 Verifikasi Pihak Ketiga yang Harus Selesai Sebelum Build Terkait

| No | Hal yang diverifikasi | Bagian |
| --- | --- | --- |
| 1 | Dukungan QRIS, Virtual Account, dan ShopeePay pada payment gateway pilihan, termasuk bank VA, API, webhook, expiry, refund, biaya, dan sandbox | 5.9 |
| 2 | Ketersediaan GoSend untuk merchant makanan di area operasional, akses API, webhook, dan kebijakan | 5A.2 |
| 3 | Ketersediaan layanan pengiriman Shopee yang resmi mendukung merchant dan pengantaran makanan untuk pesanan website | 5A.2 |
| 4 | Layanan geocoding atau peta untuk koordinat dan jarak | 5A.3 |
| 5 | Penyedia notifikasi WhatsApp resmi (jika diinginkan) | 2.4 |
| 6 | Deeplink aplikasi ShopeeFood dan GoFood (opsional) | 5.9 huruf D |

### 13.5 Daftar Periksa Sebelum Build

- Semua butir 13.3 telah diputuskan dan tercatat.
- Verifikasi 13.4 butir 1 selesai, penyedia PG terpilih, akun sandbox tersedia.
- Mode integrasi untuk GoSend dan Shopee ditetapkan (API, MANUAL, atau NONE).
- Area layanan, zona, dan tarif ongkir awal disiapkan.
- Daftar menu awal, foto, kategori, dan harga siap diunggah.
- Jam operasional, hari libur, dan kapasitas dapur ditetapkan.
- Kebijakan pembatalan, privasi, dan syarat ketentuan ditulis.
- Prototipe layar kunci disetujui pemilik.
- Lingkungan pengembangan, staging, dan produksi direncanakan, termasuk domain dan HTTPS.
- Siapa menjadi Owner dan Admin, serta kontak darurat, ditetapkan.

### 13.6 Cara Menggunakan Dokumen Ini

| Peran | Bab utama |
| --- | --- |
| Pemilik usaha | I, III, V, V-A, V-B (5B.1), XII, XIII |
| Frontend developer | IV, V, V-A, VI, VII, XI |
| Backend developer | V, V-A, V-B, VII, IX, X |
| Database engineer | V-A (5A.11), IX, X |
| UI/UX designer | IV, V-B (5B.2 dan 5B.3), XI |
| QA | V, VII, X, XII (12.7) |

**Aturan prioritas saat ada perbedaan isi antar bagian:** BAB V-B berlaku di atas bab lain, BAB V-A berlaku di atas BAB V bagian yang disebut dalam 5A.13, dan BAB VII bagian 7.1 adalah acuan tunggal status pesanan.

**Catatan struktur.** BAB V-A (Modul Delivery) dan BAB V-B (Audit dan Penyempurnaan) berada setelah BAB V sebagai adendum, sehingga daftar isi di awal dokumen belum mencantumkannya.
