# TITAN AI Consultant — The Future of Laboratory Intelligence

Bagian dari Official Digital Hub **CoP Planet TITAN Laboratorium Subholding Upstream**.
Status: **Prototype · Phase 01 (Digital Interface)**. AI Integration — Coming Soon.

## Struktur folder

```
titan-ai-consultant/
├── index.html
├── logo.png                ← TAMBAHKAN logo resmi CoP Planet TITAN (tidak disertakan)
├── README.md
└── assets/
    ├── css/titan.css
    └── js/
        ├── config.js       ← konten, tautan, roadmap, pengaturan AI (tanpa API key)
        ├── visuals.js      ← particle field (canvas)
        ├── consultant.js   ← engine konsultasi (DemoProvider / RemoteProvider) + UI
        └── main.js         ← navigasi, parallax, reveal, modal, ekosistem, roadmap
```

## Logo resmi
Salin file logo resmi ke `titan-ai-consultant/logo.png` **tanpa diubah**.
Selama file belum ada, halaman menampilkan penanda netral bertuliskan "TITAN" (bukan pengganti logo).

## Uji lokal
1. Buka folder ini di terminal, jalankan `python -m http.server 8000`
   (atau cukup klik dua kali `index.html`).
2. Buka `http://localhost:8000/`.
3. Cek: tombol hero, kartu "Explore Expertise" → "Konsultasikan bidang ini",
   contoh pertanyaan masuk ke kolom input, Send / Clear / New Consultation,
   node ekosistem (klik / Enter), tab roadmap (panah kiri-kanan), tombol "Jeda animasi",
   tampilan mobile (DevTools → Toggle device toolbar).

## Publikasi ke GitHub Pages
1. Di repository `planettitanlabshu.github.io`, unggah folder `titan-ai-consultant/`
   (Add file → Upload files → seret seluruh folder). **Jangan ubah file homepage utama.**
2. Commit ke branch yang dipakai GitHub Pages (biasanya `main`).
3. Setelah 1–2 menit, halaman tersedia di
   `https://planettitanlabshu.github.io/titan-ai-consultant/`.
4. (Opsional) Tambahkan tautan ke halaman ini dari homepage pada kesempatan terpisah.

## Integrasi AI (Phase 03)
- Ubah `TITAN.config.ai.mode` menjadi `"remote"` dan isi `endpoint` dengan URL secure backend.
- Backend (proxy) yang menyimpan API key dan mengakses knowledge base; **jangan pernah**
  menaruh API key, dokumen rahasia, atau standar berlisensi di repository publik ini.
- Respons backend mengikuti kontrak di header `assets/js/consultant.js`
  (problem, analysis, actions, references, risk, conclusion).
