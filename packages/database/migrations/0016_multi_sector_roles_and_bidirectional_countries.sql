-- ==============================================================================
-- 0016_multi_sector_roles_and_bidirectional_countries.sql
-- Migration: Multi-Sector Support (VET, SCH, ADU, YOU, HED), Sectoral
--            Accreditation, Multi-Role Capabilities (SENDING/HOSTING/PARTNER),
--            and Bidirectional Country Routing (TR <-> EU <-> EU)
-- ==============================================================================

-- ------------------------------------------------------------------------------
-- 1. Complete Reference Taxonomies (country_ref & sector_ref) to Prevent FK Errors
-- ------------------------------------------------------------------------------
INSERT INTO country_ref (code, name_tr, name_en, flag_emoji, is_program_country) VALUES
    ('BG', 'Bulgaristan', 'Bulgaria', '🇧🇬', TRUE),
    ('HR', 'Hırvatistan', 'Croatia', '🇭🇷', TRUE),
    ('CY', 'Kıbrıs', 'Cyprus', '🇨🇾', TRUE),
    ('EE', 'Estonya', 'Estonia', '🇪🇪', TRUE),
    ('GR', 'Yunanistan', 'Greece', '🇬🇷', TRUE),
    ('LV', 'Letonya', 'Latvia', '🇱🇻', TRUE),
    ('LT', 'Litvanya', 'Lithuania', '🇱🇹', TRUE),
    ('LU', 'Lüksemburg', 'Luxembourg', '🇱🇺', TRUE),
    ('MT', 'Malta', 'Malta', '🇲🇹', TRUE),
    ('SK', 'Slovakya', 'Slovakia', '🇸🇰', TRUE),
    ('SI', 'Slovenya', 'Slovenia', '🇸🇮', TRUE),
    ('NO', 'Norveç', 'Norway', '🇳🇴', TRUE),
    ('IS', 'İzlanda', 'Iceland', '🇮🇸', TRUE),
    ('LI', 'Lihtenştayn', 'Liechtenstein', '🇱🇮', TRUE),
    ('MK', 'Kuzey Makedonya', 'North Macedonia', '🇲🇰', TRUE),
    ('RS', 'Sırbistan', 'Serbia', '🇷🇸', TRUE),
    ('CH', 'İsviçre', 'Switzerland', '🇨🇭', FALSE),
    ('UK', 'Birleşik Krallık', 'United Kingdom', '🇬🇧', FALSE)
ON CONFLICT (code) DO NOTHING;

INSERT INTO sector_ref (code, name_tr, name_en, isced_field, icon_name) VALUES
    ('school_education', 'Okul Eğitimi (Anaokulu, İlkokul, Ortaokul, Lise)', 'School Education (K-12 & General Schools)', '011', 'book-open'),
    ('adult_education', 'Yetişkin Eğitimi ve Hayat Boyu Öğrenme', 'Adult Education & Lifelong Learning', '011', 'users'),
    ('youth_work', 'Gençlik Çalışmaları ve Yaygın Eğitim', 'Youth Work & Non-Formal Education', '092', 'sparkles'),
    ('higher_education', 'Yükseköğretim ve Üniversite Stajları', 'Higher Education & University Traineeships', '00', 'graduation-cap')
ON CONFLICT (code) DO NOTHING;

-- ------------------------------------------------------------------------------
-- 2. Extend organisation Table (Multi-Sector, Multi-Role, Sectoral Accreditation)
-- ------------------------------------------------------------------------------
ALTER TABLE organisation
    ADD COLUMN IF NOT EXISTS sectors TEXT[] NOT NULL DEFAULT ARRAY['VET']::TEXT[],
    ADD COLUMN IF NOT EXISTS capabilities TEXT[] NOT NULL DEFAULT ARRAY['SENDING']::TEXT[],
    ADD COLUMN IF NOT EXISTS sector_accreditations JSONB NOT NULL DEFAULT '{}'::jsonb;

-- Backfill legacy VET accreditation status into sector_accreditations JSONB idempotently
UPDATE organisation
SET sector_accreditations = jsonb_build_object(
    'VET',
    jsonb_build_object(
        'sector', 'VET',
        'status', accreditation_status
    )
)
WHERE sector_accreditations = '{}'::jsonb
  AND accreditation_status IS NOT NULL
  AND accreditation_status <> 'UNKNOWN';

CREATE INDEX IF NOT EXISTS idx_organisation_sectors ON organisation USING GIN (sectors);
CREATE INDEX IF NOT EXISTS idx_organisation_capabilities ON organisation USING GIN (capabilities);
CREATE INDEX IF NOT EXISTS idx_organisation_country ON organisation (country_code);

-- ------------------------------------------------------------------------------
-- 3. Extend host_organisation Table (Supported Sectors, Actions & Multi-Role)
-- ------------------------------------------------------------------------------
ALTER TABLE host_organisation
    ADD COLUMN IF NOT EXISTS supported_sectors TEXT[] NOT NULL DEFAULT ARRAY['VET']::TEXT[],
    ADD COLUMN IF NOT EXISTS supported_actions TEXT[] NOT NULL DEFAULT ARRAY['KA121-VET', 'KA122-VET']::TEXT[],
    ADD COLUMN IF NOT EXISTS capabilities TEXT[] NOT NULL DEFAULT ARRAY['HOSTING']::TEXT[];

CREATE INDEX IF NOT EXISTS idx_host_org_supported_sectors ON host_organisation USING GIN (supported_sectors);
CREATE INDEX IF NOT EXISTS idx_host_org_supported_actions ON host_organisation USING GIN (supported_actions);
CREATE INDEX IF NOT EXISTS idx_host_org_capabilities ON host_organisation USING GIN (capabilities);

-- ------------------------------------------------------------------------------
-- 4. Extend mobility_inquiries Table (Sector, Action & Bidirectional Country Pair)
-- ------------------------------------------------------------------------------
ALTER TABLE mobility_inquiries
    ADD COLUMN IF NOT EXISTS sector_code VARCHAR(10) NOT NULL DEFAULT 'VET',
    ADD COLUMN IF NOT EXISTS action_code VARCHAR(20),
    ADD COLUMN IF NOT EXISTS sending_country_code VARCHAR(5) NOT NULL DEFAULT 'TR',
    ADD COLUMN IF NOT EXISTS receiving_country_code VARCHAR(5);

-- Expand project_type CHECK constraint safely to support KA131 & KA151-154
DO $$
DECLARE
    constraint_rec RECORD;
BEGIN
    FOR constraint_rec IN
        SELECT conname
        FROM pg_constraint
        WHERE conrelid = 'mobility_inquiries'::regclass
          AND contype = 'c'
          AND pg_get_constraintdef(oid) ILIKE '%project_type%'
    LOOP
        EXECUTE format('ALTER TABLE mobility_inquiries DROP CONSTRAINT IF EXISTS %I', constraint_rec.conname);
    END LOOP;
END $$;

ALTER TABLE mobility_inquiries
    ADD CONSTRAINT chk_mobility_inquiries_project_type
    CHECK (project_type IN ('KA121', 'KA122', 'KA131', 'KA151', 'KA152', 'KA153', 'KA154'));

-- Backfill receiving_country_code and action_code for existing rows
UPDATE mobility_inquiries
SET receiving_country_code = host_country
WHERE receiving_country_code IS NULL;

UPDATE mobility_inquiries
SET action_code = project_type || '-' || sector_code
WHERE action_code IS NULL
  AND project_type IN ('KA121', 'KA122');

CREATE INDEX IF NOT EXISTS idx_inquiries_sector_code ON mobility_inquiries (sector_code);
CREATE INDEX IF NOT EXISTS idx_inquiries_action_code ON mobility_inquiries (action_code);
CREATE INDEX IF NOT EXISTS idx_inquiries_country_pair ON mobility_inquiries (sending_country_code, receiving_country_code);

