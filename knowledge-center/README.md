# TITAN Knowledge Center

**Connecting Knowledge. Empowering Laboratories.**

Bagian dari Official Digital Hub CoP Planet TITAN Laboratorium Subholding Upstream.
Website induk: https://planettitanlabshu.github.io/
Alamat rencana: https://planettitanlabshu.github.io/knowledge-center/

Website statis murni (HTML + CSS + JavaScript). Tidak memakai backend, database, API berbayar, atau proses build — langsung jalan di GitHub Pages.

---

## 1. Struktur Folder

```text
knowledge-center/
├── index.html                  ← Halaman utama (tidak perlu diedit untuk menambah materi)
├── logo.png                    ← Logo resmi CoP Planet TITAN (tambahkan sendiri)
├── knowledge-center.png        ← Banner hero (tambahkan sendiri)
├── README.md
├── assets/
│   ├── css/titan-knowledge.css ← Seluruh tampilan
│   └── js/
│       ├── main.js             ← Pencarian, filter, kartu, viewer, navigasi
│       ├── resources.js        ← ★ PUSAT DATA MATERI (satu-satunya file yang perlu diedit)
│       └── visuals.js          ← Animasi hero (canvas)
└── resources/
    ├── learning-modules/       ← Presentasi HTML
    ├── standards/
    ├── technical-knowledge/
    ├── best-practices/
    └── publications/
```

## 2. Aset Gambar (WAJIB DITAMBAHKAN)

Paket ini **belum** berisi `logo.png` dan `knowledge-center.png` karena file aslinya belum dilampirkan.

1. Salin logo resmi CoP Planet TITAN ke folder utama dengan nama persis **`logo.png`** (PNG transparan, persegi, ±512×512 px).
2. Salin banner ke folder utama dengan nama persis **`knowledge-center.png`** (disarankan ±1920×1080 px, < 600 KB).

Selama file belum ada, website tetap tampil rapi: muncul emblem planet sederhana sebagai pengganti logo, dan latar hero memakai visual animasi tanpa gambar. Tidak ada broken image.
Logo ditampilkan dengan `object-fit: contain`, sehingga bentuk, warna, dan proporsinya tidak berubah.

## 3. Menambahkan Materi Baru

Semua bagian (Filter, Pencarian, Latest Resources, Featured Knowledge, jumlah pada kartu pilar) membaca dari **`assets/js/resources.js`**. Desain HTML tidak perlu diubah.

### Langkah
1. Upload file ke subfolder yang sesuai, misalnya `resources/technical-knowledge/gc-natural-gas.pdf`.
2. Buka `assets/js/resources.js`, salin template di bagian bawah daftar `TITAN_RESOURCES`, lalu isi:

```js
{
  id: "tk-006",                           // unik, jangan dipakai ulang
  title: "Gas Chromatography for Natural Gas Composition",
  description: "Ringkasan 1–2 kalimat (bahasa Inggris).",
  type: "technical-knowledge",            // pilar
  category: "Laboratory Standards",       // bidang OE
  format: "PDF",
  date: "2027-01-15",                     // YYYY-MM-DD
  keywords: ["gas chromatography", "gc", "natural gas"],
  thumbnail: "",                          // opsional
  fileUrl: "resources/technical-knowledge/gc-natural-gas.pdf",
  downloadable: true,
  status: "published",
  featured: false
}
```

3. Pastikan ada **koma** di antara setiap entri `{ ... }`.
4. Commit & push. GitHub Pages memperbarui situs dalam 1–2 menit.

### Nilai yang diizinkan

| Field | Pilihan |
|---|---|
| `type` | `learning-modules`, `standards`, `technical-knowledge`, `best-practices`, `publications` |
| `category` | `ISO/IEC 17025`, `HSSE`, `Interlaboratory Collaboration`, `Laboratory Standards`, `Production Chemistry` |
| `format` | `HTML Presentation`, `PDF`, `Scientific Article`, `Digital Bulletin`, `Technical Handbook`, `External Reference` |
| `status` | `published` (file ada & disetujui), `coming-soon` (rencana, tombol nonaktif), `external` (tautan resmi penerbit) |

### Perilaku tombol
- **PDF** → dibuka di PDF viewer bawaan (modal). Tombol **Download** hanya muncul bila `downloadable: true`.
- **Presentasi HTML** → dibuka langsung di tab baru browser.
- **External Reference** → membuka situs resmi penerbit di tab baru.
- **Coming Soon** → tombol nonaktif. Jangan isi `fileUrl` sebelum file benar-benar ada.

### Mengganti Featured Knowledge
Pilih salah satu cara:
- Ubah `featured: true` pada materi yang diinginkan (dan `false` pada yang lama), **atau**
- Isi `featuredResourceId: "tk-006"` di `TITAN_CONFIG` (paling atas `resources.js`). Teks editorial bisa diubah di `featuredNote`.

### Menghapus materi contoh
Materi berstatus `coming-soon` adalah **contoh topik rencana**, bukan file yang sudah ada. Ubah, ganti, atau hapus sesuai rencana kerja CoP. Materi `lm-001` (Orientation) adalah presentasi HTML yang memang tersedia dan bisa dijadikan template presentasi.

### Membuat presentasi HTML baru
Salin `resources/learning-modules/knowledge-center-orientation.html`, ganti isi tiap `<section class="slide">`. Navigasi: tombol panah, keyboard ←/→, atau geser (swipe) di HP. Satu file mandiri, tanpa dependensi.

## 4. Deployment ke GitHub Pages

Website induk berada di repository `planettitanlabshu.github.io`. Ada dua opsi:

### Opsi A — Sebagai subfolder repository induk (paling sederhana)
1. Buka repository `planettitanlabshu/planettitanlabshu.github.io`.
2. **Add file → Upload files**, lalu seret seluruh folder `knowledge-center` (hasil ekstrak ZIP).
3. Commit ke branch utama.
4. Akses: `https://planettitanlabshu.github.io/knowledge-center/`

### Opsi B — Repository terpisah bernama `knowledge-center`
1. Buat repository baru publik bernama persis **`knowledge-center`** di akun `planettitanlabshu`.
2. Upload **isi** folder `knowledge-center` (index.html harus berada di root repository).
3. **Settings → Pages → Source: Deploy from a branch → Branch: `main` / `(root)` → Save**.
4. Tunggu 1–2 menit. Alamatnya otomatis menjadi `https://planettitanlabshu.github.io/knowledge-center/`.

Semua path lokal sudah relatif, jadi kedua opsi bekerja tanpa perubahan kode.

### Uji lokal
Klik ganda `index.html` sudah cukup untuk melihat tampilan. Untuk menguji PDF viewer secara akurat, jalankan server lokal:
```bash
python -m http.server 8000
# buka http://localhost:8000
```

## 5. Tata Kelola Konten (Repository Publik)

- Jangan menyimpan API key, password, atau token apa pun.
- Jangan mengunggah dokumen internal rahasia atau data operasional sensitif (data produksi, nama sumur, hasil uji pelanggan, dsb.).
- Jangan mengunggah salinan standar berhak cipta (ISO, ASTM, API, GPA). Gunakan `status: "external"` dengan tautan ke penerbit resmi.
- Hanya unggah materi yang sudah mendapatkan persetujuan publikasi.
- Seluruh isi repository publik dapat diakses siapa pun — termasuk file yang tidak ditautkan di halaman.

## 6. Fitur Teknis

- Pencarian langsung (judul, kata kunci, kategori, jenis/pilar, format, deskripsi) dengan highlight hasil; pintasan keyboard `/`.
- Filter 5 bidang Operational Excellence + All Resources, filter pilar dari kartu menu, tombol reset, dan empty state.
- PDF viewer modal dengan fallback "Open in new tab".
- Animasi hero canvas ringan: berhenti otomatis saat tidak terlihat / tab tidak aktif.
- Dukungan `prefers-reduced-motion`, navigasi keyboard, skip link, lazy loading gambar.
- Responsif: desktop, laptop, tablet, smartphone (tanpa horizontal overflow).
- Tidak ada statistik fiktif: angka yang tampil dihitung langsung dari `resources.js`.

---
CoP Planet TITAN · Laboratorium Subholding Upstream
*One Pertamina. One Collaboration. One Excellence.*
