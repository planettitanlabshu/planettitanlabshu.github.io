/* =====================================================================
   TITAN KNOWLEDGE CENTER — RESOURCE DATA (single source of truth)
   ---------------------------------------------------------------------
   Administrators: edit THIS FILE ONLY to add, update or remove resources.
   The search, category filters, Latest Resources and Featured Knowledge
   sections all read from the TITAN_RESOURCES list below.

   Full guide: see README.md → "Adding a New Resource".

   FIELD REFERENCE
   ---------------------------------------------------------------------
   id              Unique ID, e.g. "tk-006". Never reuse an ID.
   title           Resource title (English).
   description     1–2 sentence summary shown on the card.
   type            Knowledge pillar (resource type). One of:
                   "learning-modules" | "standards" | "technical-knowledge"
                   | "best-practices" | "publications"
   category        Operational Excellence field. One of:
                   "ISO/IEC 17025" | "HSSE" | "Interlaboratory Collaboration"
                   | "Laboratory Standards" | "Production Chemistry"
   format          Document format. One of:
                   "HTML Presentation" | "PDF" | "Scientific Article"
                   | "Digital Bulletin" | "Technical Handbook" | "External Reference"
   date            Publication date "YYYY-MM-DD", or null if not yet published.
   keywords        Array of search keywords.
   thumbnail       Relative image path (e.g. "resources/publications/bulletin-01.jpg")
                   or "" to use the built-in icon. Missing images fall back safely.
   fileUrl         Relative path to the file inside /resources/,
                   or an official https:// link for External References,
                   or "" when the file is not available yet.
   downloadable    true only if the file may be downloaded (PDF etc.).
   status          "published"   → file exists and is approved
                   "coming-soon" → planned; buttons are disabled
                   "external"    → link to an official external publisher
   featured        true to show in Featured Knowledge (see TITAN_CONFIG).
   ===================================================================== */

window.TITAN_CONFIG = {
  homepageUrl: "https://planettitanlabshu.github.io/",

  /* Featured Knowledge: set an ID here to pin a specific resource.
     Leave "" to use the first resource marked featured: true. */
  featuredResourceId: "",

  /* Editorial text shown beside the Featured resource (optional). */
  featuredNote:
    "Reliable results begin with understanding how much we can trust each measurement. This module is a priority for laboratory competency development across all sites.",

  /* Number of cards shown in Latest Resources. */
  latestCount: 6
};

/* The five Operational Excellence fields used by the category filter. */
window.TITAN_CATEGORIES = [
  "ISO/IEC 17025",
  "HSSE",
  "Interlaboratory Collaboration",
  "Laboratory Standards",
  "Production Chemistry"
];

/* The five Knowledge Pillars shown as navigation cards. */
window.TITAN_SECTIONS = [
  {
    key: "learning-modules",
    number: "01",
    title: "Learning Modules",
    icon: "presentation",
    summary: "Interactive HTML presentations for building laboratory competence.",
    topics: ["Laboratory fundamentals", "Analytical chemistry", "Laboratory instrumentation",
             "Quality management systems", "Laboratory calculations", "Production chemistry",
             "Technical competency development"]
  },
  {
    key: "standards",
    number: "02",
    title: "Standards & References",
    icon: "standards",
    summary: "Reference information and official links for laboratory standards and guidelines.",
    topics: ["ISO/IEC 17025", "ASTM International", "API Standards", "GPA Standards",
             "Laboratory technical guidelines", "Reference materials"]
  },
  {
    key: "technical-knowledge",
    number: "03",
    title: "Technical Knowledge",
    icon: "instrument",
    summary: "Applied knowledge for oil and gas laboratory testing and analysis.",
    topics: ["Gas Chromatography", "Crude Oil Analysis", "Produced Water Analysis",
             "Water Injection Quality", "Petroleum Testing", "Laboratory Instrumentation",
             "Sampling Techniques", "Analytical Methods", "Measurement Uncertainty", "Method Validation"]
  },
  {
    key: "best-practices",
    number: "04",
    title: "Best Practices & Case Studies",
    icon: "innovation",
    summary: "Shared experience, innovation and solutions to technical laboratory problems.",
    topics: ["Laboratory troubleshooting", "Instrument troubleshooting", "Technical case studies",
             "Laboratory innovation", "Continuous improvement", "Lessons learned",
             "Operational excellence", "Interlaboratory knowledge sharing"]
  },
  {
    key: "publications",
    number: "05",
    title: "Digital Publications",
    icon: "library",
    summary: "Bulletins, articles, pocketbooks and handbooks from CoP Planet TITAN.",
    topics: ["TITAN Bulletin", "Scientific articles", "Technical publications", "Laboratory pocketbooks",
             "Technical handbooks", "Knowledge sharing documents", "Approved research publications"]
  }
];

/* ---------------------------------------------------------------------
   RESOURCES
   Entries marked "coming-soon" are planned topics only — no file is
   linked. Replace or remove them as real, approved materials arrive.
   --------------------------------------------------------------------- */
window.TITAN_RESOURCES = [

  /* ===== 01 — LEARNING MODULES ===== */
  {
    id: "lm-001",
    title: "TITAN Knowledge Center Orientation",
    description: "A short interactive presentation on how to navigate the Knowledge Center, find resources and contribute approved materials.",
    type: "learning-modules",
    category: "Interlaboratory Collaboration",
    format: "HTML Presentation",
    date: "2026-12-10",
    keywords: ["orientation", "guide", "contribute", "knowledge sharing", "how to"],
    thumbnail: "",
    fileUrl: "resources/learning-modules/knowledge-center-orientation.html",
    downloadable: false,
    status: "published",
    featured: false
  },
  {
    id: "lm-002",
    title: "Fundamentals of ISO/IEC 17025:2017 for Laboratory Personnel",
    description: "Core requirements of the standard — impartiality, competence, traceability, and the management system — explained for daily laboratory work.",
    type: "learning-modules",
    category: "ISO/IEC 17025",
    format: "HTML Presentation",
    date: null,
    keywords: ["iso 17025", "accreditation", "quality management", "kan", "competence"],
    thumbnail: "",
    fileUrl: "",
    downloadable: false,
    status: "coming-soon",
    featured: false
  },
  {
    id: "lm-003",
    title: "Laboratory Calculations: Concentration, Dilution and Unit Conversion",
    description: "Worked examples of routine laboratory calculations with attention to significant figures and rounding.",
    type: "learning-modules",
    category: "Laboratory Standards",
    format: "HTML Presentation",
    date: null,
    keywords: ["calculation", "dilution", "concentration", "unit conversion", "significant figures"],
    thumbnail: "",
    fileUrl: "",
    downloadable: false,
    status: "coming-soon",
    featured: false
  },
  {
    id: "lm-004",
    title: "Introduction to Production Chemistry",
    description: "An overview of demulsifiers, corrosion inhibitors and scale inhibitors, and the laboratory tests that support their selection.",
    type: "learning-modules",
    category: "Production Chemistry",
    format: "HTML Presentation",
    date: null,
    keywords: ["demulsifier", "corrosion inhibitor", "scale inhibitor", "bottle test", "chemical treatment"],
    thumbnail: "",
    fileUrl: "",
    downloadable: false,
    status: "coming-soon",
    featured: false
  },

  /* ===== 02 — STANDARDS & REFERENCES (official external links only) ===== */
  {
    id: "std-001",
    title: "ISO/IEC 17025:2017 — Official Standard Page",
    description: "General requirements for the competence of testing and calibration laboratories. Official ISO catalogue page for purchase and information.",
    type: "standards",
    category: "ISO/IEC 17025",
    format: "External Reference",
    date: null,
    keywords: ["iso", "iec", "17025", "testing laboratory", "calibration", "accreditation"],
    thumbnail: "",
    fileUrl: "https://www.iso.org/standard/66912.html",
    downloadable: false,
    status: "external",
    featured: false
  },
  {
    id: "std-002",
    title: "KAN — Komite Akreditasi Nasional",
    description: "Indonesia's national accreditation body for testing and calibration laboratories. Official website for accreditation schemes and guidance.",
    type: "standards",
    category: "ISO/IEC 17025",
    format: "External Reference",
    date: null,
    keywords: ["kan", "bsn", "akreditasi", "accreditation", "indonesia"],
    thumbnail: "",
    fileUrl: "https://kan.bsn.go.id/",
    downloadable: false,
    status: "external",
    featured: false
  },
  {
    id: "std-003",
    title: "ASTM International",
    description: "Publisher of petroleum and petroleum product test methods (Committee D02) widely used in upstream laboratories.",
    type: "standards",
    category: "Laboratory Standards",
    format: "External Reference",
    date: null,
    keywords: ["astm", "d02", "petroleum testing", "test method", "crude oil"],
    thumbnail: "",
    fileUrl: "https://www.astm.org/",
    downloadable: false,
    status: "external",
    featured: false
  },
  {
    id: "std-004",
    title: "API — American Petroleum Institute Standards",
    description: "Industry standards including the Manual of Petroleum Measurement Standards (MPMS) for sampling and measurement.",
    type: "standards",
    category: "Laboratory Standards",
    format: "External Reference",
    date: null,
    keywords: ["api", "mpms", "petroleum measurement", "sampling", "standards"],
    thumbnail: "",
    fileUrl: "https://www.api.org/",
    downloadable: false,
    status: "external",
    featured: false
  },
  {
    id: "std-005",
    title: "GPA Midstream Association Standards",
    description: "Standards for natural gas and NGL analysis, including gas chromatography methods and physical property tables.",
    type: "standards",
    category: "Laboratory Standards",
    format: "External Reference",
    date: null,
    keywords: ["gpa", "natural gas", "ngl", "gas chromatography", "gpa 2261", "gpa 2172"],
    thumbnail: "",
    fileUrl: "https://gpamidstream.org/",
    downloadable: false,
    status: "external",
    featured: false
  },

  /* ===== 03 — TECHNICAL KNOWLEDGE ===== */
  {
    id: "tk-001",
    title: "Measurement Uncertainty Estimation in Petroleum Testing",
    description: "A practical approach to identifying uncertainty sources, building an uncertainty budget and reporting expanded uncertainty for routine petroleum tests.",
    type: "technical-knowledge",
    category: "ISO/IEC 17025",
    format: "HTML Presentation",
    date: null,
    keywords: ["measurement uncertainty", "uncertainty budget", "gum", "expanded uncertainty", "method validation"],
    thumbnail: "",
    fileUrl: "",
    downloadable: false,
    status: "coming-soon",
    featured: true
  },
  {
    id: "tk-002",
    title: "Gas Chromatography for Natural Gas Composition",
    description: "Principles, column selection, calibration and common pitfalls in GC analysis of natural gas.",
    type: "technical-knowledge",
    category: "Laboratory Standards",
    format: "PDF",
    date: null,
    keywords: ["gas chromatography", "gc", "natural gas", "calibration", "tcd", "fid"],
    thumbnail: "",
    fileUrl: "",
    downloadable: false,
    status: "coming-soon",
    featured: false
  },
  {
    id: "tk-003",
    title: "Produced Water and Water Injection Quality Parameters",
    description: "Key parameters — oil in water, TSS, dissolved oxygen, bacteria and scaling tendency — and why they matter for injection systems.",
    type: "technical-knowledge",
    category: "Production Chemistry",
    format: "PDF",
    date: null,
    keywords: ["produced water", "water injection", "oil in water", "tss", "scaling", "bacteria"],
    thumbnail: "",
    fileUrl: "",
    downloadable: false,
    status: "coming-soon",
    featured: false
  },
  {
    id: "tk-004",
    title: "Representative Sampling of Crude Oil and Produced Fluids",
    description: "Good practice for obtaining representative samples, from sampling point selection to sample handling and preservation.",
    type: "technical-knowledge",
    category: "Laboratory Standards",
    format: "PDF",
    date: null,
    keywords: ["sampling", "crude oil", "representative sample", "sample handling", "bs&w"],
    thumbnail: "",
    fileUrl: "",
    downloadable: false,
    status: "coming-soon",
    featured: false
  },
  {
    id: "tk-005",
    title: "Laboratory Chemical Safety and Hazard Communication",
    description: "Safe handling, storage and labelling of laboratory chemicals, using Safety Data Sheets and GHS hazard communication.",
    type: "technical-knowledge",
    category: "HSSE",
    format: "PDF",
    date: null,
    keywords: ["hsse", "chemical safety", "sds", "ghs", "ppe", "hazard"],
    thumbnail: "",
    fileUrl: "",
    downloadable: false,
    status: "coming-soon",
    featured: false
  },

  /* ===== 04 — BEST PRACTICES & CASE STUDIES ===== */
  {
    id: "bp-001",
    title: "Interlaboratory Comparison and Proficiency Testing",
    description: "How laboratories can plan comparisons, interpret z-scores and act on results to strengthen confidence in their data.",
    type: "best-practices",
    category: "Interlaboratory Collaboration",
    format: "Scientific Article",
    date: null,
    keywords: ["proficiency testing", "interlaboratory comparison", "z-score", "ilc", "pt"],
    thumbnail: "",
    fileUrl: "",
    downloadable: false,
    status: "coming-soon",
    featured: false
  },
  {
    id: "bp-002",
    title: "Lessons Learned: Closing Nonconformities Effectively",
    description: "Root cause analysis, correction and corrective action — practical lessons for closing findings from audits and assessments.",
    type: "best-practices",
    category: "ISO/IEC 17025",
    format: "Scientific Article",
    date: null,
    keywords: ["nonconformity", "root cause", "corrective action", "audit", "lessons learned"],
    thumbnail: "",
    fileUrl: "",
    downloadable: false,
    status: "coming-soon",
    featured: false
  },
  {
    id: "bp-003",
    title: "Instrument Troubleshooting Case Studies",
    description: "Structured troubleshooting of common instrument problems, shared as short case studies from laboratory practice.",
    type: "best-practices",
    category: "Laboratory Standards",
    format: "Scientific Article",
    date: null,
    keywords: ["troubleshooting", "instrument", "case study", "maintenance", "continuous improvement"],
    thumbnail: "",
    fileUrl: "",
    downloadable: false,
    status: "coming-soon",
    featured: false
  },

  /* ===== 05 — DIGITAL PUBLICATIONS ===== */
  {
    id: "pub-001",
    title: "TITAN Bulletin — Edition 01",
    description: "The first edition of the CoP Planet TITAN digital bulletin, featuring community updates and technical highlights.",
    type: "publications",
    category: "Interlaboratory Collaboration",
    format: "Digital Bulletin",
    date: null,
    keywords: ["bulletin", "newsletter", "community", "cop planet titan"],
    thumbnail: "",
    fileUrl: "",
    downloadable: false,
    status: "coming-soon",
    featured: false
  },
  {
    id: "pub-002",
    title: "Laboratory Pocketbook: BS&W and Water Content Testing",
    description: "A concise field reference for basic sediment and water and water content determination in crude oil.",
    type: "publications",
    category: "Production Chemistry",
    format: "Technical Handbook",
    date: null,
    keywords: ["pocketbook", "bs&w", "water content", "crude oil", "centrifuge", "karl fischer"],
    thumbnail: "",
    fileUrl: "",
    downloadable: false,
    status: "coming-soon",
    featured: false
  },
  {
    id: "pub-003",
    title: "HSSE Handbook for Laboratory Personnel",
    description: "Essential HSSE practices for laboratory work — from risk assessment to emergency response.",
    type: "publications",
    category: "HSSE",
    format: "Technical Handbook",
    date: null,
    keywords: ["hsse", "handbook", "risk assessment", "emergency response", "laboratory safety"],
    thumbnail: "",
    fileUrl: "",
    downloadable: false,
    status: "coming-soon",
    featured: false
  }

  /* ---- Copy the template below to add a new resource ----
  ,{
    id: "tk-006",
    title: "",
    description: "",
    type: "technical-knowledge",
    category: "Laboratory Standards",
    format: "PDF",
    date: "2027-01-15",
    keywords: [],
    thumbnail: "",
    fileUrl: "resources/technical-knowledge/your-file.pdf",
    downloadable: true,
    status: "published",
    featured: false
  }
  */
];
