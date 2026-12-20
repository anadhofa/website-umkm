# Website Profil UMKM - Cangkir Jeda

Website profil untuk memperkenalkan Cangkir Jeda, menampilkan cerita usaha, galeri, produk, dan informasi kontak. Katalog produk dimuat dari JSON; form kontak menyediakan validasi dan preview data di browser.

## Fitur

- Beranda dan profil UMKM.
- Halaman tentang usaha dan tim.
- Halaman produk dengan menu statis, katalog dari JSON, filter kategori, tabel harga, dan FAQ accordion.
- Galeri gambar dan audio.
- Form kontak dengan validasi, preview, dan penyimpanan data di `localStorage` browser.
- Tata letak responsif; halaman produk menggunakan Bootstrap 5.3.8 dari aset lokal.

## Struktur Proyek

```text
.
├── index.html
├── tentang.html
├── produk.html
├── galeri.html
├── kontak.html
├── css/
│   └── style.css
├── js/
│   ├── app.js
│   ├── catalog-api.js
│   ├── form.js
│   ├── newsletter.js
│   └── script.js
├── data/
│   └── products.json
└── assets/
    ├── audio/
    ├── images/
    └── vendor/
        └── bootstrap/
            ├── bootstrap.min.css
            ├── bootstrap.bundle.min.js
            └── LICENSE
```

## Cara Menjalankan

Jalankan server statis dari root proyek, misalnya dengan ekstensi **Live Server** di VS Code. Buka `index.html` melalui alamat lokal server. Server diperlukan agar katalog dapat mengambil `data/products.json` melalui `fetch`.

## Live URL

https://anadhofa.github.io/website-umkm/

## Catatan Quality Assurance

- **Halaman dan aset:** kelima halaman dibuka melalui server lokal. Tidak ditemukan tautan lokal atau fragment yang rusak, gambar gagal dimuat, maupun error JavaScript di console. Katalog berhasil memuat 8 data produk.
- **Heading dan gambar:** semua gambar memiliki atribut `alt` (gambar dekoratif boleh menggunakan `alt=""`). Heading section "Hubungi Kami" sudah diselaraskan menjadi `h2`.
- **Keyboard:** Tab dan Shift+Tab dapat memindahkan fokus; Enter mengaktifkan tautan dan fragment; Space membuka menu mobile, mengubah filter produk, dan mencentang checkbox form.
- **Responsif:** diperiksa pada ukuran mobile, tablet, dan desktop. Tidak ditemukan horizontal overflow; menu navigasi mobile dapat dibuka.
- **HTML validator:** pemeriksaan struktural lokal dilakukan, tetapi validator standar seperti HTML Tidy tidak tersedia. Source tidak dikirim ke validator pihak ketiga.
- **CSS:** stylesheet dan Bootstrap lokal termuat tanpa error console. Aset pihak ketiga tidak lagi dimuat dari CDN pada halaman Produk. Referensi stylesheet duplikat dan selector yang tidak terpakai pada markup saat ini sudah dibersihkan. Selector `.ghost-button` dan `.js-product-card:not(.card)` dipertahankan karena dipakai oleh kartu yang dibuat di `app.js`. Stylelint tidak tersedia.
- **Lighthouse:** belum dijalankan.

### Perbaikan Audit

- **P2:** judul tab Galeri sekarang sesuai dengan kontennya.
- **P2:** heading section Tentang Kami sudah memakai level yang sejajar.
- **P3:** referensi stylesheet dan module katalog duplikat sudah dihapus.
- **P3:** selector CSS yang tidak dipakai telah dibersihkan; selector yang diperlukan oleh helper JavaScript tetap dipertahankan.
