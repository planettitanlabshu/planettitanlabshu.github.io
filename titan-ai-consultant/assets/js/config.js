/* ==========================================================================
   TITAN AI CONSULTANT — Configuration
   Satu-satunya tempat untuk data konten & pengaturan integrasi.
   PENTING: JANGAN pernah menaruh API key, token, atau dokumen berlisensi di sini.
   File ini dipublikasikan secara terbuka melalui GitHub Pages.
   ========================================================================== */
window.TITAN = window.TITAN || {};

TITAN.config = {
  version: "0.1.0-phase01",

  links: {
    home: "https://planettitanlabshu.github.io/",
    calculator: "https://planettitanlabshu.github.io/laboratory-calculator/"
  },

  /* Integrasi AI (Phase 03).
     mode "demo"   : simulasi antarmuka, tanpa koneksi ke mesin AI.
     mode "remote" : panggil secure backend milik CoP (proxy) — API key disimpan
                     di server, BUKAN di repository ini. */
  ai: {
    mode: "demo",
    endpoint: "",          // contoh nanti: "https://<secure-backend>/api/consult"
    timeoutMs: 30000
  },

  domains: [
    { id: "iso",   code: "01", name: "ISO/IEC 17025",                 color: "#3d8bff",
      keywords: ["iso", "17025", "klausul", "audit", "temuan", "ketidaksesuaian", "korektif", "akar penyebab", "kan", "akreditasi"],
      topics: ["Interpretasi klausul", "Audit internal", "Ketidaksesuaian", "Tindakan korektif", "Sistem manajemen laboratorium"] },
    { id: "chem",  code: "02", name: "Production Chemistry",          color: "#22ff9a",
      keywords: ["demulsifier", "emulsi", "emulsion", "scale", "korosi", "corrosion", "water treatment", "crude", "bottle test", "dosis"],
      topics: ["Demulsifier", "Emulsion", "Scale", "Corrosion", "Water treatment", "Crude oil treatment"] },
    { id: "method",code: "03", name: "Analytical Methods",            color: "#22d3ee",
      keywords: ["astm", "api", "gpa", "metode", "verifikasi metode", "prosedur uji"],
      topics: ["ASTM", "API", "GPA", "Metode pengujian", "Verifikasi metode"] },
    { id: "hsse",  code: "04", name: "Laboratory HSSE",               color: "#ff3b5c",
      keywords: ["hsse", "safety", "keselamatan", "bahaya", "risk", "risiko", "limbah", "waste", "sds", "msds"],
      topics: ["Chemical safety", "Risk assessment", "Laboratory safety", "Waste management"] },
    { id: "trouble", code: "05", name: "Laboratory Troubleshooting",  color: "#ffb020",
      keywords: ["gas chromatography", "kromatografi", "gc", "instrumen", "instrument", "troubleshoot", "peak", "baseline", "alat"],
      topics: ["Gas chromatography", "Instrument performance", "Analytical problems", "Equipment troubleshooting"] },
    { id: "qaqc",  code: "06", name: "Quality Assurance & Quality Control", color: "#a78bfa",
      keywords: ["validasi", "validation", "ketidakpastian", "uncertainty", "control chart", "proficiency", "uji profisiensi", "qc", "qa", "spesifikasi", "oos"],
      topics: ["Method validation", "Measurement uncertainty", "Control chart", "Proficiency testing", "Quality control"] },
    { id: "calc",  code: "07", name: "Laboratory Calculation",        color: "#38bdf8",
      keywords: ["hitung", "menghitung", "perhitungan", "kalkulasi", "konversi", "unit", "statistik", "rumus"],
      topics: ["Chemical calculation", "Unit conversion", "Analytical calculation", "Statistical calculation"] },
    { id: "mgmt",  code: "08", name: "Laboratory Management",         color: "#f472b6",
      keywords: ["kpi", "kompetensi", "aset", "asset", "continuous improvement", "operational excellence", "manajemen lab", "sdm"],
      topics: ["Laboratory KPI", "Competency development", "Asset management", "Continuous improvement", "Operational excellence"] }
  ],

  sampleQuestions: [
    "Bagaimana melakukan analisis akar penyebab temuan ISO/IEC 17025?",
    "Bagaimana menentukan dosis optimum demulsifier?",
    "Bagaimana mengevaluasi performa gas chromatography?",
    "Bagaimana menghitung ketidakpastian pengukuran?",
    "Bagaimana melakukan investigasi hasil uji di luar spesifikasi?"
  ],

  ecosystem: [
    { id: "std",    label: "Laboratory Standards",  domain: "iso",    color: "#3d8bff",
      desc: "Kerangka ISO/IEC 17025 dan sistem manajemen mutu sebagai fondasi kompetensi dan ketertelusuran laboratorium." },
    { id: "chem",   label: "Production Chemistry",  domain: "chem",   color: "#22ff9a",
      desc: "Pengetahuan kimia produksi: emulsi, demulsifier, scale, korosi, dan pengolahan air terproduksi." },
    { id: "method", label: "Analytical Methods",    domain: "method", color: "#22d3ee",
      desc: "Pemahaman metode uji standar dan verifikasi metode sebelum digunakan secara rutin." },
    { id: "know",   label: "Technical Knowledge",   domain: null,     color: "#7dd3fc",
      desc: "Pengetahuan teknis lintas laboratorium yang akan dikurasi dan divalidasi oleh pakar CoP." },
    { id: "hsse",   label: "Laboratory HSSE",       domain: "hsse",   color: "#ff3b5c",
      desc: "Budaya keselamatan: bahan kimia, penilaian risiko, keselamatan kerja, dan pengelolaan limbah laboratorium." },
    { id: "qa",     label: "Quality Assurance",     domain: "qaqc",   color: "#a78bfa",
      desc: "Validasi metode, ketidakpastian pengukuran, control chart, dan uji profisiensi." },
    { id: "calc",   label: "Laboratory Calculator", domain: "calc",   color: "#38bdf8", link: "calculator",
      desc: "Terhubung dengan Laboratory Calculator Planet TITAN untuk perhitungan laboratorium." },
    { id: "mgmt",   label: "Laboratory Management", domain: "mgmt",   color: "#f472b6",
      desc: "KPI, pengembangan kompetensi, manajemen aset, dan continuous improvement laboratorium." }
  ],

  roadmap: [
    { code: "01", name: "Digital Interface", status: "active",
      desc: "Perancangan antarmuka TITAN AI Consultant, arsitektur informasi, dan simulasi alur konsultasi (prototipe ini)." },
    { code: "02", name: "Knowledge Base Development", status: "planned",
      desc: "Kurasi pengetahuan internal yang telah diverifikasi, dengan pengelolaan hak akses dan kerahasiaan dokumen." },
    { code: "03", name: "AI Integration", status: "planned",
      desc: "Integrasi mesin AI melalui secure backend. AI Integration — Coming Soon." },
    { code: "04", name: "Pilot Testing & Validation", status: "planned",
      desc: "Uji coba terbatas bersama personel laboratorium kompeten dan validasi oleh pakar (human expert validation)." },
    { code: "05", name: "Laboratory Ecosystem Integration", status: "planned",
      desc: "Integrasi dengan ekosistem digital Planet TITAN dan kolaborasi antarlaboratorium." }
  ]
};
