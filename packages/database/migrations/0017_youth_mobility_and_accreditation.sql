-- ==============================================================================
-- 0017_youth_mobility_and_accreditation.sql
-- Migration: Youth Mobility Programmes (KA151-YOU, KA152-YOU, KA153-YOU),
--            Advance Planning Visits (APV) and Youthpass Templates (PKG-EXP-13)
-- Project: ErasmusMobility / Mobility Nexus
-- Note: Pure DDL schema only (zero synthetic/dummy INSERT seed rows).
-- ==============================================================================

-- ------------------------------------------------------------------------------
-- 1. Youth Accreditations (KA150-YOU / KA151-YOU)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS youth_accreditations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organisation_id UUID NOT NULL REFERENCES organisation(id) ON DELETE CASCADE,
    accreditation_code VARCHAR(80) NOT NULL UNIQUE,
    status VARCHAR(20) NOT NULL DEFAULT 'ACTIVE'
        CHECK (status IN ('ACTIVE', 'PENDING', 'EXPIRED', 'REVOKED')),
    target_age_range VARCHAR(20) NOT NULL DEFAULT '13-30',
    annual_youth_quota INTEGER NOT NULL DEFAULT 30
        CHECK (annual_youth_quota >= 1 AND annual_youth_quota <= 500),
    inclusion_target_percent SMALLINT NOT NULL DEFAULT 25
        CHECK (inclusion_target_percent >= 0 AND inclusion_target_percent <= 100),
    youthpass_enabled BOOLEAN NOT NULL DEFAULT TRUE,
    valid_from DATE,
    valid_until DATE,
    activity_distribution JSONB NOT NULL DEFAULT '{}'::jsonb,
    erasmus_plan_summary TEXT,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT chk_youth_accreditations_dates CHECK (
        valid_from IS NULL OR valid_until IS NULL OR valid_until >= valid_from
    )
);

DROP TRIGGER IF EXISTS trg_youth_accreditations_updated_at ON youth_accreditations;
CREATE TRIGGER trg_youth_accreditations_updated_at
    BEFORE UPDATE ON youth_accreditations
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

CREATE INDEX IF NOT EXISTS idx_youth_accreditations_org_id
    ON youth_accreditations (organisation_id);
CREATE INDEX IF NOT EXISTS idx_youth_accreditations_status
    ON youth_accreditations (status);

COMMENT ON TABLE youth_accreditations IS
    'KA150-YOU accredited youth organisations and annual KA151-YOU quota/inclusion settings';

-- ------------------------------------------------------------------------------
-- 2. Youth Mobility Projects (KA151-YOU, KA152-YOU, KA153-YOU)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS youth_mobility_projects (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organisation_id UUID NOT NULL REFERENCES organisation(id) ON DELETE CASCADE,
    youth_accreditation_id UUID REFERENCES youth_accreditations(id) ON DELETE SET NULL,
    action_code VARCHAR(20) NOT NULL
        CHECK (action_code IN ('KA151-YOU', 'KA152-YOU', 'KA153-YOU')),
    activity_format VARCHAR(50) NOT NULL DEFAULT 'YOUTH_EXCHANGE'
        CHECK (activity_format IN (
            'YOUTH_EXCHANGE',
            'TRAINING_COURSE',
            'SEMINAR',
            'PARTNERSHIP_BUILDING_ACTIVITY',
            'STUDY_VISIT',
            'JOB_SHADOWING',
            'SYSTEM_DEVELOPMENT'
        )),
    project_title VARCHAR(255) NOT NULL,
    project_acronym VARCHAR(40),
    theme VARCHAR(150) NOT NULL,
    description TEXT,
    min_age SMALLINT
        CHECK (min_age IS NULL OR (min_age >= 13 AND min_age <= 30)),
    max_age SMALLINT
        CHECK (max_age IS NULL OR (max_age >= 13 AND max_age <= 30)),
    participant_count INTEGER NOT NULL
        CHECK (participant_count >= 1 AND participant_count <= 60),
    fewer_opportunities_count INTEGER NOT NULL DEFAULT 0
        CHECK (fewer_opportunities_count >= 0),
    group_leader_count INTEGER NOT NULL DEFAULT 0
        CHECK (group_leader_count >= 0),
    accompanying_persons_count INTEGER NOT NULL DEFAULT 0
        CHECK (accompanying_persons_count >= 0),
    venue_country_code VARCHAR(3) REFERENCES country_ref(code) ON UPDATE CASCADE,
    venue_city VARCHAR(120),
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    duration_days INTEGER NOT NULL
        CHECK (duration_days >= 2 AND duration_days <= 60),
    has_apv BOOLEAN NOT NULL DEFAULT FALSE,
    partner_countries JSONB NOT NULL DEFAULT '[]'::jsonb,
    non_formal_methods JSONB NOT NULL DEFAULT '[]'::jsonb,
    status VARCHAR(30) NOT NULL DEFAULT 'DRAFT'
        CHECK (status IN ('DRAFT', 'PLANNED', 'SUBMITTED', 'APPROVED', 'ACTIVE', 'COMPLETED', 'ARCHIVED')),
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT chk_youth_projects_dates CHECK (end_date >= start_date),
    CONSTRAINT chk_youth_projects_age_order CHECK (
        min_age IS NULL OR max_age IS NULL OR min_age <= max_age
    ),
    CONSTRAINT chk_youth_projects_fewer_opp_bound CHECK (
        fewer_opportunities_count <= participant_count
    ),
    CONSTRAINT chk_youth_projects_ka152_age CHECK (
        action_code <> 'KA152-YOU'
        OR (min_age IS NOT NULL AND max_age IS NOT NULL AND min_age >= 13 AND max_age <= 30)
    ),
    CONSTRAINT chk_youth_projects_ka152_participants CHECK (
        action_code <> 'KA152-YOU'
        OR (participant_count >= 16 AND participant_count <= 60)
    ),
    CONSTRAINT chk_youth_projects_ka152_duration CHECK (
        action_code <> 'KA152-YOU'
        OR (duration_days >= 5 AND duration_days <= 21)
    ),
    CONSTRAINT chk_youth_projects_ka152_leaders CHECK (
        action_code <> 'KA152-YOU'
        OR group_leader_count >= 2
    ),
    CONSTRAINT chk_youth_projects_ka153_participants CHECK (
        action_code <> 'KA153-YOU'
        OR (participant_count >= 1 AND participant_count <= 50)
    )
);

DROP TRIGGER IF EXISTS trg_youth_mobility_projects_updated_at ON youth_mobility_projects;
CREATE TRIGGER trg_youth_mobility_projects_updated_at
    BEFORE UPDATE ON youth_mobility_projects
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

CREATE INDEX IF NOT EXISTS idx_youth_projects_org_id
    ON youth_mobility_projects (organisation_id);
CREATE INDEX IF NOT EXISTS idx_youth_projects_action_code
    ON youth_mobility_projects (action_code);
CREATE INDEX IF NOT EXISTS idx_youth_projects_accreditation_id
    ON youth_mobility_projects (youth_accreditation_id);
CREATE INDEX IF NOT EXISTS idx_youth_projects_status
    ON youth_mobility_projects (status);
CREATE INDEX IF NOT EXISTS idx_youth_projects_dates
    ON youth_mobility_projects (start_date, end_date);
CREATE INDEX IF NOT EXISTS idx_youth_projects_partner_countries
    ON youth_mobility_projects USING GIN (partner_countries);

COMMENT ON TABLE youth_mobility_projects IS
    'Unified Erasmus+ Youth Mobility projects table for KA151-YOU, KA152-YOU (Youth Exchanges), and KA153-YOU (Youth Workers)';

-- ------------------------------------------------------------------------------
-- 3. Youth Advance Planning Visits (APV Plans)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS youth_apv_plans (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    project_id UUID NOT NULL REFERENCES youth_mobility_projects(id) ON DELETE CASCADE,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    duration_days SMALLINT NOT NULL DEFAULT 2
        CHECK (duration_days >= 1 AND duration_days <= 2),
    venue_country_code VARCHAR(3) REFERENCES country_ref(code) ON UPDATE CASCADE,
    venue_city VARCHAR(120),
    total_apv_participants INTEGER NOT NULL DEFAULT 2
        CHECK (total_apv_participants >= 2),
    young_participants_included BOOLEAN NOT NULL DEFAULT FALSE,
    participants JSONB NOT NULL DEFAULT '[]'::jsonb,
    agenda_summary TEXT,
    safety_and_venue_inspection_notes TEXT,
    status VARCHAR(20) NOT NULL DEFAULT 'PLANNED'
        CHECK (status IN ('PLANNED', 'CONFIRMED', 'COMPLETED', 'CANCELLED')),
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT chk_youth_apv_dates CHECK (end_date >= start_date)
);

DROP TRIGGER IF EXISTS trg_youth_apv_plans_updated_at ON youth_apv_plans;
CREATE TRIGGER trg_youth_apv_plans_updated_at
    BEFORE UPDATE ON youth_apv_plans
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

CREATE INDEX IF NOT EXISTS idx_youth_apv_plans_project_id
    ON youth_apv_plans (project_id);
CREATE INDEX IF NOT EXISTS idx_youth_apv_plans_status
    ON youth_apv_plans (status);

COMMENT ON TABLE youth_apv_plans IS
    'Advance Planning Visits (APV) of 1-2 working days preparing Youth Exchanges and accredited youth activities';

-- ------------------------------------------------------------------------------
-- 4. Youthpass Templates (8 EU Key Competences for Lifelong Learning)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS youthpass_templates (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    project_id UUID REFERENCES youth_mobility_projects(id) ON DELETE CASCADE,
    organisation_id UUID NOT NULL REFERENCES organisation(id) ON DELETE CASCADE,
    action_code VARCHAR(20) NOT NULL DEFAULT 'KA152-YOU'
        CHECK (action_code IN ('KA151-YOU', 'KA152-YOU', 'KA153-YOU')),
    template_title VARCHAR(255) NOT NULL,
    key_competences JSONB NOT NULL DEFAULT '[]'::jsonb,
    non_formal_methods JSONB NOT NULL DEFAULT '[]'::jsonb,
    reflection_plan TEXT,
    mentor_support_notes TEXT,
    is_default BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

DROP TRIGGER IF EXISTS trg_youthpass_templates_updated_at ON youthpass_templates;
CREATE TRIGGER trg_youthpass_templates_updated_at
    BEFORE UPDATE ON youthpass_templates
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

CREATE INDEX IF NOT EXISTS idx_youthpass_templates_project_id
    ON youthpass_templates (project_id);
CREATE INDEX IF NOT EXISTS idx_youthpass_templates_org_id
    ON youthpass_templates (organisation_id);
CREATE INDEX IF NOT EXISTS idx_youthpass_templates_action_code
    ON youthpass_templates (action_code);
CREATE INDEX IF NOT EXISTS idx_youthpass_templates_competences
    ON youthpass_templates USING GIN (key_competences);

COMMENT ON TABLE youthpass_templates IS
    'Youthpass recognition templates mapping the 8 EU Key Competences for Lifelong Learning and non-formal reflection methods';
