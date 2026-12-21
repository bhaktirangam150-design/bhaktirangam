# भक्तिरंगम (Bhaktirangam) – Global Sanatan Digital Library

> **“सनातन ज्ञान — प्रमाण सहित, सरल भाषा में, सम्पूर्ण विश्व के लिए।”**

- **Organization:** Bhaktirangam
- **Founder & Chief Editor:** Hitesh Shastri (हितेश शास्त्री)
- **Primary Language:** Hindi (हिन्दी)
- **Multilingual Support:** Hindi, Sanskrit (संस्कृतम्), English (extensible i18n architecture)

---

## 1. Architectural Overview & Directory Structure

```text
bhaktirangam_library/
├── index.html                              # Responsive, accessible main library interface
├── manifest.json                           # PWA offline manifest
├── sw.js                                   # Service worker for offline reading
├── README.md                               # Technical documentation & deployment guide
├── assets/
│   └── favicon.svg                         # Official Bhaktirangam vector emblem
├── css/
│   └── style.css                           # Classical-modern theme, dark/light modes, print CSS
├── js/
│   ├── app.js                              # Core controller, 14-point renderer, pagination, CMS, bookmarks
│   ├── data/
│   │   ├── taxonomy.js                     # All 13 core knowledge domains & subcategories
│   │   ├── vedas_vedanga.js                # Domain 1 (Four Vedas) & Domain 2 (Vedanga, Upanishads, Brahma Sutras)
│   │   ├── puranas_bhagavata_gita.js       # Domain 3 (18 Mahapuranas), Domain 4 (Bhagavata), Domain 5 (Bhagavad Gita)
│   │   ├── itihasa_mantra_devata.js        # Domain 6 (Ramayana/Mahabharata), Domain 7 (Mantra/Stotra), Domain 8 (Devata)
│   │   └── bhakti_sanskrit_jyotisha_arts.js# Domains 9–13 (Bhaktamal, Padavali, Sanskrit Univ, Jyotisha, Yoga/Ayurveda)
│   └── modules/
│       ├── search.js                       # Diacritic & Vedic-svara-insensitive search engine
│       ├── audio.js                        # Web Speech Devanagari recitation & speed controller
│       └── i18n.js                         # Trilingual UI localization (Hindi, Sanskrit, English)
└── database/
    ├── schema.sql                          # Multi-million record PostgreSQL/SQLite schema
    └── seed.sql                            # Initial domain taxonomy seed script
```

---

## 2. The 14-Point Standard Scripture Schema

Every scripture record in Bhaktirangam strictly implements all 14 mandated fields:
1. **Scripture Name** (`scriptureName`)
2. **Edition and Source** (`editionSource`)
3. **Chapter / Mandala / Sukta / Sutra Number** (`referenceNumber`)
4. **Original Sanskrit Text** (`sanskritText` — with Vedic svara markings where established)
5. **IAST Transliteration** (`transliteration`)
6. **Padaccheda** (`padaccheda`)
7. **Anvaya** (`anvaya`)
8. **Word-by-Word Grammatical Meaning** (`wordMeanings`)
9. **Simple Hindi Translation** (`hindiMeaning`)
10. **Detailed Bhavartha** (`detailedBhavartha`)
11. **Philosophical Commentary & Acharya Bhashyas** (`philosophicalCommentary`)
12. **English Translation** (`englishTranslation`)
13. **Audio / Pronunciation Notes** (`audioNotes`)
14. **References and Textual Variants** (`referencesNotes`)

---

## 3. Deployment Instructions

### Local & Static Hosting (GitHub Pages, Netlify, Vercel, Cloudflare Pages)
1. Extract `bhaktirangam_library.zip`.
2. Serve the folder over HTTP/HTTPS (e.g., `python3 -m http.server 8080` or upload directly to any static host).
3. Open `http://localhost:8080` in any modern desktop or mobile browser.

### Enterprise Database Scaling (Millions of Records)
1. Provision a PostgreSQL 15+ database.
2. Execute `database/schema.sql` and `database/seed.sql`.
3. Connect a REST/GraphQL API endpoint (`GET /api/v1/entries?domain=...&q=...&page=...`) to `js/app.js` in place of the local seed arrays.
4. Use the built-in **⚙️ CMS (Editorial Management System)** to add verified entries and export clean JSON packages (`bhaktirangam_verified_corpus.json`) for peer review and ingestion.

---

## 4. Authenticity & Completeness Manifest

- **Zero Fabrication Policy:** No Vedic mantras, svara accents, citations, authors, or historical dates have been invented.
- **Public Domain & Attribution:** All included texts are sourced from established public-domain editions (Shakala, Madhyandina, Taittiriya, Kauthuma, Shaunaka, critical Gita/Bhagavata/Ramayana/Mahabharata texts).
- **Incomplete Collections Labeled:** This initial release provides the complete 13-domain platform architecture, database schema, CMS, and **17 deeply annotated, verified flagship entries** across all 13 domains. Full multi-thousand-verse corpora (e.g., all 10,552 Rigveda mantras, all 700 Gita verses, all 18,000 Bhagavata shlokas, all 18 Mahapuranas) are structurally indexed and ready for sequential verified content packages.
