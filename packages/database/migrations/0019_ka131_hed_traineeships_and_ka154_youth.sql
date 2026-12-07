-- ==============================================================================
-- 0019_ka131_hed_traineeships_and_ka154_youth.sql
-- Migration: KA131-HED University Traineeships (ECHE, SMP/BIP/Doctoral Offers)
--            and KA154-YOU Youth Participation Activities Schema (PKG-EXP-23)
-- Project: ErasmusMobility / Mobility Nexus
-- Note: Pure DDL schema only (zero synthetic/dummy INSERT seed rows).
-- ==============================================================================

-- ------------------------------------------------------------------------------
-- 1. Higher Education Institution ECHE Records (Universite ECHE Belgeleri)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS hei_eche_records (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organisation_id UUID NOT NULL REFERENCES organisation(id) ON DELETE CASCADE,
    eche_code VARCHAR(60) NOT NULL UNIQUE,
    erasmus_code VARCHAR(40) NOT NULL,
    is_consortium BOOLEAN NOT NULL DEFAULT FALSE,
    consortium_accreditation_code VARCHAR(80),
    accreditation_valid_from DATE,
    accreditation_valid_until DATE,
    status VARCHAR(20) NOT NULL DEFAULT 'ACTIVE'
        CHECK (status IN ('ACTIVE', 'PENDING', 'EXPIRED', 'REVOKED')),
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT chk_hei_eche_dates CHECK (
        accreditation_valid_from IS NULL
        OR accreditation_valid_until IS NULL
        OR accreditation_valid_until >= accreditation_valid_from
    )
);

DROP TRIGGER IF EXISTS trg_hei_eche_records_updated_at ON hei_eche_records;
CREATE TRIGGER trg_hei_eche_records_updated_at
    BEFORE UPDATE ON hei_eche_records
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

CREATE INDEX IF NOT EXISTS idx_hei_eche_records_org_id
    ON hei_eche_records (organisation_id);
CREATE INDEX IF NOT EXISTS idx_hei_eche_records_erasmus_code
    ON hei_eche_records (erasmus_code);
CREATE INDEX IF NOT EXISTS idx_hei_eche_records_status
    ON hei_eche_records (status);

COMMENT ON TABLE hei_eche_records IS
    'Erasmus Charter for Higher Education (ECHE) and consortium accreditation records for KA131-HED universities';

-- ------------------------------------------------------------------------------
-- 2. KA131-HED University Traineeship Offers (Universite Staj Kabul Ilanlari)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS ka131_traineeship_offers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    host_id UUID NOT NULL REFERENCES host_organisation(id) ON DELETE CASCADE,
    title_tr VARCHAR(255) NOT NULL,
    title_en VARCHAR(255) NOT NULL,
    description_tr TEXT,
    description_en TEXT,
    isced_f_codes TEXT[] NOT NULL DEFAULT '{}',
    esco_skills TEXT[] NOT NULL DEFAULT '{}',
    eligible_study_cycles TEXT[] NOT NULL DEFAULT ARRAY[
        'SHORT_CYCLE',
        'BACHELOR',
        'MASTER',
        'DOCTORAL',
        'RECENT_GRADUATE'
    ],
    duration_min_months SMALLINT NOT NULL DEFAULT 2
        CHECK (duration_min_months >= 1 AND duration_min_months <= 12),
    duration_max_months SMALLINT NOT NULL DEFAULT 12
        CHECK (duration_max_months >= 2 AND duration_max_months <= 12),
    accepts_short_term_doctoral BOOLEAN NOT NULL DEFAULT FALSE,
    accepts_bip BOOLEAN NOT NULL DEFAULT FALSE,
    accepts_recent_graduates BOOLEAN NOT NULL DEFAULT TRUE,
    ola_ready BOOLEAN NOT NULL DEFAULT TRUE,
    stipend_available BOOLEAN NOT NULL DEFAULT FALSE,
    stipend_details VARCHAR(255),
    weekly_hours SMALLINT
        CHECK (weekly_hours IS NULL OR (weekly_hours >= 15 AND weekly_hours <= 45)),
    mentor_title VARCHAR(150),
    working_languages TEXT[] NOT NULL DEFAULT ARRAY['EN'],
    available_slots INTEGER NOT NULL DEFAULT 2
        CHECK (available_slots >= 1 AND available_slots <= 100),
    status VARCHAR(20) NOT NULL DEFAULT 'OPEN'
        CHECK (status IN ('OPEN', 'PAUSED', 'FILLED', 'CLOSED')),
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT chk_ka131_duration_bounds CHECK (
        duration_max_months >= duration_min_months
    )
);

DROP TRIGGER IF EXISTS trg_ka131_traineeship_offers_updated_at ON ka131_traineeship_offers;
CREATE TRIGGER trg_ka131_traineeship_offers_updated_at
    BEFORE UPDATE ON ka131_traineeship_offers
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

CREATE INDEX IF NOT EXISTS idx_ka131_offers_host_id
    ON ka131_traineeship_offers (host_id);
CREATE INDEX IF NOT EXISTS idx_ka131_offers_status_ola
    ON ka131_traineeship_offers (status, ola_ready);
CREATE INDEX IF NOT EXISTS idx_ka131_offers_isced_f_codes
    ON ka131_traineeship_offers USING GIN (isced_f_codes);
CREATE INDEX IF NOT EXISTS idx_ka131_offers_esco_skills
    ON ka131_traineeship_offers USING GIN (esco_skills);
CREATE INDEX IF NOT EXISTS idx_ka131_offers_working_languages
    ON ka131_traineeship_offers USING GIN (working_languages);
CREATE INDEX IF NOT EXISTS idx_ka131_offers_study_cycles
    ON ka131_traineeship_offers USING GIN (eligible_study_cycles);

COMMENT ON TABLE ka131_traineeship_offers IS
    'KA131-HED host enterprise traineeship offers (SMP 2-12 months, short-term doctoral 5-30 days, BIP, recent graduates) indexed by ISCED-F and ESCO';

-- ------------------------------------------------------------------------------
-- 3. KA154-YOU Youth Participation Projects (Genclik Katilimi Projeleri)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS ka154_participation_projects (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organisation_id UUID NOT NULL REFERENCES organisation(id) ON DELETE CASCADE,
    project_title VARCHAR(255) NOT NULL,
    scope VARCHAR(20) NOT NULL
        CHECK (scope IN ('NATIONAL', 'INTERNATIONAL')),
    event_format VARCHAR(60) NOT NULL
        CHECK (event_format IN (
            'POLICY_DIALOGUE_WORKSHOP',
            'YOUTH_PARLIAMENT_SIMULATION',
            'DIGITAL_HYBRID_CONSULTATION',
            'ADVOCACY_CAMPAIGN',
            'CITIZENSHIP_LAB',
            'LOCAL_DEMOCRACY_FORUM'
        )),
    target_decision_makers TEXT[] NOT NULL DEFAULT '{}',
    youth_group_count INTEGER NOT NULL DEFAULT 1
        CHECK (youth_group_count >= 1 AND youth_group_count <= 50),
    estimated_young_participants INTEGER NOT NULL DEFAULT 20
        CHECK (estimated_young_participants >= 4 AND estimated_young_participants <= 2000),
    has_physical_mobility BOOLEAN NOT NULL DEFAULT FALSE,
    partner_country_codes TEXT[] NOT NULL DEFAULT '{}',
    project_duration_months SMALLINT NOT NULL DEFAULT 12
        CHECK (project_duration_months >= 3 AND project_duration_months <= 24),
    coaching_days INTEGER NOT NULL DEFAULT 0
        CHECK (coaching_days >= 0 AND coaching_days <= 30),
    timeline JSONB NOT NULL DEFAULT '[]'::jsonb,
    budget_summary JSONB NOT NULL DEFAULT '{}'::jsonb,
    status VARCHAR(20) NOT NULL DEFAULT 'DRAFT'
        CHECK (status IN ('DRAFT', 'SUBMITTED', 'APPROVED', 'ACTIVE', 'COMPLETED', 'ARCHIVED')),
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

DROP TRIGGER IF EXISTS trg_ka154_participation_projects_updated_at ON ka154_participation_projects;
CREATE TRIGGER trg_ka154_participation_projects_updated_at
    BEFORE UPDATE ON ka154_participation_projects
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

CREATE INDEX IF NOT EXISTS idx_ka154_projects_org_id
    ON ka154_participation_projects (organisation_id);
CREATE INDEX IF NOT EXISTS idx_ka154_projects_scope_status
    ON ka154_participation_projects (scope, status);
CREATE INDEX IF NOT EXISTS idx_ka154_projects_decision_makers
    ON ka154_participation_projects USING GIN (target_decision_makers);
CREATE INDEX IF NOT EXISTS idx_ka154_projects_partner_countries
    ON ka154_participation_projects USING GIN (partner_country_codes);
CREATE INDEX IF NOT EXISTS idx_ka154_projects_timeline
    ON ka154_participation_projects USING GIN (timeline);

COMMENT ON TABLE ka154_participation_projects IS
    'KA154-YOU National and International Youth Participation Activities linking young people with democratic decision-makers';
