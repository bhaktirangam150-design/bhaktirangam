-- ============================================================================
-- BHAKTIRANGAM – GLOBAL SANATAN DIGITAL LIBRARY
-- Scalable Multi-Million Record Relational Database Schema (PostgreSQL / SQLite)
-- Founder & Chief Editor: Hitesh Shastri
-- Guiding Principle: "सनातन ज्ञान — प्रमाण सहित, सरल भाषा में, सम्पूर्ण विश्व के लिए।"
-- ============================================================================

CREATE TABLE IF NOT EXISTS domains (
    domain_id VARCHAR(50) PRIMARY KEY,
    display_order INT NOT NULL,
    title_hi VARCHAR(255) NOT NULL,
    title_sa VARCHAR(255) NOT NULL,
    title_en VARCHAR(255) NOT NULL,
    description_hi TEXT,
    completeness_status VARCHAR(120) DEFAULT 'partial_verified'
);

CREATE TABLE IF NOT EXISTS scriptures (
    scripture_id VARCHAR(80) PRIMARY KEY,
    domain_id VARCHAR(50) NOT NULL REFERENCES domains(domain_id),
    subcategory_id VARCHAR(80),
    title_sa VARCHAR(255) NOT NULL,
    title_hi VARCHAR(255) NOT NULL,
    title_en VARCHAR(255) NOT NULL,
    shakha_or_recension VARCHAR(150),
    author_or_rishi VARCHAR(200),
    edition_source TEXT NOT NULL,
    public_domain_verified BOOLEAN NOT NULL DEFAULT TRUE,
    total_expected_verses INT,
    verified_verses_count INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Core 14-Point Standard Verse / Sutra / Entry Table (Partitionable by domain_id for 10M+ records)
CREATE TABLE IF NOT EXISTS scripture_entries (
    entry_id VARCHAR(100) PRIMARY KEY,
    scripture_id VARCHAR(80) NOT NULL REFERENCES scriptures(scripture_id),
    domain_id VARCHAR(50) NOT NULL REFERENCES domains(domain_id),
    subcategory_id VARCHAR(80),
    mandala_skandha_kanda INT,
    sukta_adhyaya_sarga INT,
    mantra_shloka_sutra VARCHAR(40),
    reference_label VARCHAR(200) NOT NULL,
    rishi_devata_chhanda_svara TEXT,
    -- 4. Original Sanskrit Text (Samhita Patha with Vedic Svara)
    sanskrit_samhita_text TEXT NOT NULL,
    -- Pada Patha (for Vedic Samhitas where established)
    sanskrit_pada_patha TEXT,
    -- 5. IAST Transliteration
    transliteration_iast TEXT,
    -- 6. Padaccheda
    padaccheda TEXT,
    -- 7. Anvaya
    anvaya TEXT,
    -- 8. Word-by-Word Grammatical Meaning
    word_by_word_meaning TEXT NOT NULL,
    -- 9. Simple Hindi Translation
    simple_hindi_meaning TEXT NOT NULL,
    -- 10. Detailed Bhavartha
    detailed_bhavartha TEXT NOT NULL,
    -- 11. Philosophical Commentary
    philosophical_commentary TEXT,
    -- 12. English Translation
    english_translation TEXT,
    -- 13. Audio / Recitation Metadata
    audio_url VARCHAR(500),
    audio_pronunciation_notes TEXT,
    -- 14. References & Textual Variants
    references_and_variants TEXT NOT NULL,
    verification_status VARCHAR(30) NOT NULL CHECK (verification_status IN ('verified', 'pending_verification', 'variant_noted')),
    verified_by VARCHAR(150) DEFAULT 'Hitesh Shastri Editorial Board',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Traditional Acharya Commentaries (Shankara, Ramanuja, Madhva, Nimbarka, Vallabha, Shridhara, Sayana, etc.)
CREATE TABLE IF NOT EXISTS acharya_bhashyas (
    bhashya_id SERIAL PRIMARY KEY,
    entry_id VARCHAR(100) NOT NULL REFERENCES scripture_entries(entry_id) ON DELETE CASCADE,
    acharya_name_hi VARCHAR(150) NOT NULL,
    acharya_name_en VARCHAR(150) NOT NULL,
    sampradaya VARCHAR(120) NOT NULL,
    commentary_title VARCHAR(200) NOT NULL,
    original_sanskrit_bhashya TEXT,
    hindi_summary TEXT NOT NULL,
    english_summary TEXT,
    edition_reference TEXT NOT NULL
);

-- Saints, Devotees & Bhaktamal Biographical Records (Historical vs Traditional Distinguished)
CREATE TABLE IF NOT EXISTS sant_bhakta_profiles (
    saint_id VARCHAR(80) PRIMARY KEY,
    name_hi VARCHAR(150) NOT NULL,
    name_en VARCHAR(150) NOT NULL,
    sampradaya VARCHAR(150),
    guru_parampara VARCHAR(250),
    historical_period_and_birthplace TEXT,
    traditional_hagiography TEXT,
    core_teachings TEXT NOT NULL,
    authentic_compositions TEXT,
    references_notes TEXT NOT NULL
);

-- Indexes for sub-50ms search across millions of verses
CREATE INDEX idx_entries_domain ON scripture_entries(domain_id, subcategory_id);
CREATE INDEX idx_entries_scripture ON scripture_entries(scripture_id, mandala_skandha_kanda, sukta_adhyaya_sarga);
CREATE INDEX idx_entries_verification ON scripture_entries(verification_status);
