# TITAN Events & Competition Center

Halaman induk kegiatan dan kompetisi **CoP Planet TITAN Laboratorium SHU**.

- Halaman induk: `https://planettitanlabshu.github.io/events/`
- Detail kegiatan pertama: `https://planettitanlabshu.github.io/events/2027/witness-sampling/`

Seluruh kartu, statistik, filter, kalender, kompetisi, dan arsip dibaca dari **satu sumber data**: `events.json`.
Untuk menambah kegiatan baru **tidak perlu mengubah `index.html`**.

---

## 1. Struktur folder

```text
events/
├── index.html                  ← halaman induk (jangan diubah saat menambah event)
├── events.json                 ← database kegiatan
├── README.md                   ← panduan ini
├── assets/
│   ├── witness-sampling-2027.webp
│   └── planet-titan-logo.webp
└── 2027/
    └── witness-sampling/
        └── index.html          ← isi dengan HTML Witness Sampling yang sudah ada
```

> Folder `2027/witness-sampling/` sengaja dikirim kosong (hanya berisi `.gitkeep`).
> Salin file HTML Witness Sampling yang sudah Anda miliki ke folder ini dengan nama **`index.html`**.

---

## 2. Upload ke GitHub Pages

Pilih **salah satu** cara.

### Cara A: repo terpisah bernama `events` (disarankan)

Tidak menyentuh repo homepage sama sekali.

1. Di akun GitHub `planettitanlabshu`, buat repository baru bernama **`events`**, lalu set **Public**.
2. Buka repo `events` → **Add file → Upload files**.
3. Seret **isi** folder `events/` (bukan folder `events`-nya): `index.html`, `events.json`, `README.md`, folder `assets`, folder `2027`.
4. Klik **Commit changes**.
5. Buka **Settings → Pages → Source: Deploy from a branch → Branch: `main` / (root) → Save**.
6. Tunggu 1–3 menit, lalu buka `https://planettitanlabshu.github.io/events/`.

### Cara B: sebagai folder di repo homepage

1. Buka repo `planettitanlabshu.github.io`.
2. **Add file → Upload files**, lalu seret **folder `events`** utuh.
3. Commit. Halaman tersedia di alamat yang sama: `/events/`.

> Gunakan hanya satu cara. Jika folder `events/` ada di repo homepage **dan** ada repo bernama `events`, keduanya memperebutkan URL yang sama.

### Menempatkan HTML Witness Sampling

Upload file HTML Witness Sampling yang sudah ada ke `2027/witness-sampling/index.html`.
Di GitHub: masuk ke folder `2027/witness-sampling` → **Add file → Upload files**. Nama file harus `index.html`.

### Menghubungkan menu 06 di homepage

Pada `index.html` homepage, arahkan kartu **06 Events & Competition** ke:

```
https://planettitanlabshu.github.io/events/
```

Samakan pola kartu LIVE yang sudah ada (misalnya kartu 08), lalu ganti status `COMING SOON` menjadi `LIVE`.

---

## 3. Menambah kegiatan baru (3 langkah)

1. **Tambahkan gambar** thumbnail ke `assets/` (disarankan `.webp`, 1280×720, < 300 KB).
2. **Tambahkan halaman detail** di `TAHUN/nama-kegiatan/index.html`, misalnya `2027/workshop-iso-17025/index.html`.
3. **Tambahkan data** ke array `events` di `events.json`. Pisahkan dengan koma dari entri sebelumnya.

```json
{
  "id": "TITAN-EVT-2027-002",
  "title": "Nama Kegiatan",
  "category": "Training & Workshop",
  "type": "event",
  "description": "Deskripsi singkat kegiatan.",
  "startDate": "2027-03-10T08:00:00+07:00",
  "endDate": "2027-03-10T16:00:00+07:00",
  "displayDate": "10 Maret 2027",
  "timezone": "WIB",
  "location": "Nama Lokasi",
  "thumbnail": "assets/nama-gambar.webp",
  "detailUrl": "./2027/nama-kegiatan/",
  "featured": false,
  "statusOverride": null,
  "year": 2027,
  "documents": []
}
```

Simpan, lalu commit. Statistik, filter, kalender, dan arsip ikut diperbarui otomatis.

### Penjelasan field

| Field | Keterangan |
|---|---|
| `id` | ID unik, pola `TITAN-EVT-TAHUN-NNN` (kompetisi: `TITAN-CMP-TAHUN-NNN`). |
| `title` | Nama kegiatan. |
| `category` | Kategori; warnanya diatur di objek `categories`. |
| `type` | `"event"` atau `"competition"`. |
| `description` | Deskripsi singkat untuk kartu. |
| `startDate` / `endDate` | Format ISO dengan zona waktu, mis. `+07:00` (WIB). `endDate` adalah batas akhir, bukan hari terakhir. Untuk kegiatan sampai 28 Jan, isi `2027-01-29T00:00:00+07:00`. |
| `displayDate` | Teks tanggal yang tampil di kartu. |
| `timezone` | `WIB`, `WITA`, atau `WIT`. Dipakai kalender untuk menentukan tanggal. |
| `location` | Lokasi kegiatan; otomatis masuk ke filter lokasi. |
| `coordinator`, `host` | Opsional. Ditampilkan di kartu Featured. |
| `thumbnail` | Path gambar relatif terhadap `events/`. |
| `detailUrl` | Path halaman detail, mis. `./2027/nama-kegiatan/`. Kosongkan (`""`) untuk menyembunyikan tombol Explore Event. |
| `featured` | `true` agar tampil sebagai Featured Event. Disarankan hanya satu. |
| `statusOverride` | `null` (otomatis) atau status manual, lihat bagian 4. |
| `year` | Tahun kegiatan (untuk filter dan arsip). |
| `documents` | Daftar dokumen. Tombol hanya muncul jika diisi. |

---

## 4. Status kegiatan

**Otomatis berdasarkan jadwal** (`statusOverride: null`):

| Kondisi | Status |
|---|---|
| Sebelum `startDate` | Upcoming |
| Antara `startDate` dan `endDate` | Scheduled Period in Progress |
| Setelah `endDate` | Scheduled Period Ended (otomatis masuk arsip) |

**Manual oleh pengurus** (isi `statusOverride`):

| Nilai | Status tampil |
|---|---|
| `"postponed"` | Postponed |
| `"cancelled"` | Cancelled |
| `"confirmed-completed"` | Confirmed Completed |

Kartu **Completed Events** pada dashboard hanya menghitung kegiatan berstatus `confirmed-completed`.
Kegiatan yang jadwalnya sudah lewat tetapi belum dikonfirmasi ditampilkan sebagai catatan *"menunggu konfirmasi"*.

> Jam `00:00` pada Witness Sampling adalah batas sementara berdasarkan tanggal, bukan jam resmi.
> Ubah `startDate`/`endDate` di `events.json` setelah jam resmi dikonfirmasi.

---

## 5. Dokumentasi kegiatan (setelah event)

Tombol dokumen hanya muncul jika array `documents` berisi data:

```json
"documents": [
  { "label": "Laporan Kegiatan", "url": "2027/witness-sampling/docs/laporan.pdf" },
  { "label": "Galeri Foto", "url": "https://link-galeri-resmi" }
]
```

Pastikan file sudah diupload dan sudah disetujui untuk publikasi.

---

## 6. Mengaktifkan Competition Center

Tambahkan entri dengan `"type": "competition"` (dan kategori, mis. `"Competition"`).
Bagian **NEXT CHALLENGE AWAITS** otomatis berganti menjadi daftar kompetisi, dan tab Competition menampilkan jumlahnya.

---

## 7. Menambah kategori & warna

Tambahkan di objek `categories` pada `events.json`:

```json
"Proficiency Testing": { "color": "#4dd2ff", "icon": "flask" }
```

Kategori yang belum terdaftar tetap berfungsi dengan warna hijau default.
Legenda kalender hanya menampilkan kategori yang benar-benar dipakai oleh kegiatan.

---

## 8. Preview lokal

Browser memblokir pembacaan `events.json` jika `index.html` dibuka langsung (`file://`). Jalankan local server:

```bash
cd events
python -m http.server 8000
# buka http://localhost:8000/
```

Atau gunakan ekstensi **Live Server** di VS Code.

---

## 9. Pemeriksaan cepat setelah update

- Validasi `events.json` (mis. di jsonlint.com). Satu koma yang salah membuat seluruh data gagal dimuat. Halaman akan menampilkan pesan error yang jelas.
- Tekan **Ctrl+F5** setelah commit untuk melewati cache browser.
- Uji tombol **Explore Event** setelah halaman detail diupload.

---

**CoP Planet TITAN Laboratorium SHU** · One Pertamina — Laboratory Excellence
