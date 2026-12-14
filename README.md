# TulisKita - Toko Alat Tulis Online

Project UAS Pemrograman Web 1 (Business Web Application Development)
Studi kasus nomor 5: **Inventory & Sales Management - Toko Alat Tulis**

## Identitas

| | |
|---|---|
| Nama | Chirla Indhira Putri |
| NIM | 241091700303 |
| Nomor absen | 5 |
| Program studi | Sistem Informasi S-1, Universitas Pamulang Kampus Serang |
| Mata kuliah | Pemrograman Web 1 (Semester 5) |

## Tautan

- Repository: https://github.com/chirlaindira-cpu/project-uas-tuliskita
- Website: https://chirlaindira-cpu.github.io/project-uas-tuliskita/

## Deskripsi

TulisKita adalah aplikasi web toko alat tulis yang dipakai oleh **satu peran pengguna, yaitu pelanggan**, tanpa login. Pelanggan dapat melihat barang beserta stoknya, memasukkan barang ke keranjang, melakukan checkout dengan pilihan pembayaran, lalu melihat riwayat pembelian. Stok barang berkurang otomatis saat checkout dan kembali saat pesanan dibatalkan. Seluruh data disimpan di LocalStorage browser, tanpa database dan tanpa backend.

## Fitur Utama

1. **Katalog barang**: pencarian nama, filter kategori, informasi stok, dan penanda barang habis.
2. **Keranjang belanja (CRUD)**
   - Create: tambah barang dari katalog.
   - Read: tampilkan isi keranjang dan total belanja.
   - Update: ubah jumlah dengan tombol + dan -, dibatasi oleh stok.
   - Delete: hapus satu barang atau kosongkan keranjang (dengan popup konfirmasi).
3. **Checkout dan pembayaran**: form data pemesan dengan validasi, stok berkurang otomatis. Metode pembayaran:
   - Transfer Bank (BCA, BRI, Mandiri, BNI) dengan nomor Virtual Account.
   - QRIS dengan kode QR.
   - Bayar di Tempat (COD).
4. **Riwayat pembelian**: daftar pesanan, status pembayaran (Menunggu Pembayaran, Dibayar, Bayar di Tempat), filter tanggal, rincian pesanan, dan total belanja.
5. **Pembatalan pesanan**: pesanan dihapus dari riwayat dan stok barang dikembalikan.
6. **Beranda** (tambahan): bagian pembuka, kategori, stok terbatas, produk terlaris, dan keunggulan toko.

## Daftar Produk (10 barang)

| No | Barang | Kategori | Harga |
|---|---|---|---|
| 1 | Pulpen Hitam 0.5 | Tulis | Rp 3.500 |
| 2 | Buku Tulis 38 Lembar | Buku | Rp 4.500 |
| 3 | Pensil 2B | Tulis | Rp 2.500 |
| 4 | Penghapus | Perlengkapan | Rp 2.000 |
| 5 | Kertas HVS A4 | Kertas | Rp 5.000 |
| 6 | Stabilo berwarna | Tulis | Rp 7.000 |
| 7 | Penggaris 30 cm | Perlengkapan | Rp 4.000 |
| 8 | Pensil Warna 12 Warna | Alat Gambar | Rp 18.000 |
| 9 | Tipe-X | Tulis | Rp 5.000 |
| 10 | Buku Gambar A4 | Alat Gambar | Rp 9.000 |

## Pemenuhan Ketentuan UAS

| Ketentuan | Penerapan |
|---|---|
| Minimal 3 halaman saling terhubung | 4 halaman: Beranda, Katalog, Keranjang, Riwayat, dihubungkan lewat menu navigasi |
| Minimal 5 fitur utama | 5 fitur utama (lihat bagian Fitur Utama) |
| HTML5 dan Semantic HTML | `header`, `nav`, `main`, `section`, `article`, `footer`, serta `label` yang terhubung ke input |
| CSS responsif | Variabel warna di `:root`, flexbox dan grid, media query 600 px dan 800 px |
| JavaScript: function, selection, looping, object | Banyak function, `if`/`else`, `for...of`/`forEach`/`map`/`filter`, dan object untuk barang serta pesanan |
| DOM dan EventListener | `getElementById`, `querySelector`, `innerHTML`, `createElement`, serta `addEventListener` (click, submit, change, input, keydown) |
| jQuery minimal satu fitur | Halaman Riwayat: filter tanggal, `fadeToggle` rincian pesanan, dan pembatalan pesanan |
| Validasi form | Form checkout: nama, nomor HP, alamat, metode pembayaran, dan bank |
| LocalStorage | Kunci `barang`, `keranjang`, `transaksi`, dan `versiData` |
| Berjalan di browser | Cukup membuka `index.html`, tanpa instalasi |

### Aturan validasi form checkout

- Nama lengkap: minimal 3 karakter.
- Nomor HP: diawali `08`, total 10 sampai 13 digit.
- Alamat pengiriman: minimal 10 karakter.
- Metode pembayaran: wajib dipilih.
- Bank: wajib dipilih jika metode Transfer Bank.

## Teknologi

- HTML5
- CSS3
- JavaScript (ES6)
- jQuery 3.7.1 (dimuat dari CDN)
- qrcode.js (library pembuat kode QR, lisensi MIT)
- LocalStorage

## Struktur Folder

```
project-uas-tuliskita/
|-- index.html        Beranda
|-- katalog.html      Katalog barang
|-- keranjang.html    Keranjang dan checkout
|-- riwayat.html      Riwayat pembelian
|-- style.css         Seluruh gaya tampilan
|-- script.js         Seluruh logika program
|-- qrcode.js         Library pembuat kode QR
|-- gambar/           Foto produk
`-- README.md
```

## Cara Menjalankan

1. Download atau clone repository ini.
2. Buka `index.html` di browser (tidak perlu server atau database).
3. Atau buka versi online lewat tautan website di atas.

## Mengubah Data Awal

Data awal barang ada di bagian `Data awal barang` pada `script.js`.

- Ubah stok semua barang sekaligus lewat `STOK_SEMUA`.
- Setelah mengubah data awal, **naikkan angka `VERSI_DATA`** agar browser memuat ulang data awal. Keranjang dan riwayat akan dikosongkan satu kali.
- Nama file gambar harus huruf kecil dan sesuai nama barang (spasi dan titik diganti tanda hubung), contoh: `pulpen-hitam-0-5.jpeg`.

## Catatan

- Pembayaran bersifat **simulasi**. Nomor Virtual Account dan kode QR dibuat oleh program, bukan dari bank atau penyedia QRIS yang sebenarnya.
- Data tersimpan di browser masing-masing pengguna. Untuk mengembalikan data awal, hapus LocalStorage lewat DevTools (Application, Local Storage).
