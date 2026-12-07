-- ==============================================================================
-- 0018_partner_search_and_demand_pool.sql
-- Migration: Partner Search Listings & Applications, Demand Pool Requests & Offers
--            (PKG-EXP-18)
-- Project: ErasmusMobility / Mobility Nexus
-- Note: Pure DDL schema only (zero synthetic/dummy INSERT seed rows).
-- ==============================================================================

-- ------------------------------------------------------------------------------
-- 1. Partner Search Listings (Proje Ortagi Arama Ilanlari)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS partner_search_listings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organisation_id UUID NOT NULL REFERENCES organisation(id) ON DELETE CASCADE,
    action_code VARCHAR(20) NOT NULL
        CHECK (action_code IN (
            'KA121-VET', 'KA122-VET',
            'KA121-SCH', 'KA122-SCH',
            'KA121-ADU', 'KA122-ADU',
            'KA131-HED',
            'KA151-YOU', 'KA152-YOU', 'KA153-YOU', 'KA154-YOU',
            'KA210-VET', 'KA210-SCH', 'KA210-ADU', 'KA210-YOU',
            'KA220-VET', 'KA220-SCH', 'KA220-ADU', 'KA220-YOU', 'KA220-HED'
        )),
    sector_code VARCHAR(10) NOT NULL
        CHECK (sector_code IN ('VET', 'SCH', 'ADU', 'YOU', 'HED')),
    poster_role VARCHAR(30) NOT NULL
        CHECK (poster_role IN ('COORDINATOR', 'HOST', 'SENDING_PARTNER')),
    title_tr VARCHAR(255) NOT NULL,
    title_en VARCHAR(255) NOT NULL,
    description_tr TEXT NOT NULL,
    description_en TEXT NOT NULL,
    target_countries TEXT[] NOT NULL DEFAULT '{}',
    required_partner_types TEXT[] NOT NULL DEFAULT '{}',
    priority_tags TEXT[] NOT NULL DEFAULT '{}',
    call_round VARCHAR(40),
    application_deadline DATE,
    working_languages TEXT[] NOT NULL DEFAULT ARRAY['EN'],
    status VARCHAR(20) NOT NULL DEFAULT 'OPEN'
        CHECK (status IN ('OPEN', 'PAUSED', 'FILLED', 'CLOSED', 'EXPIRED')),
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

DROP TRIGGER IF EXISTS trg_partner_search_listings_updated_at ON partner_search_listings;
CREATE TRIGGER trg_partner_search_listings_updated_at
    BEFORE UPDATE ON partner_search_listings
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

CREATE INDEX IF NOT EXISTS idx_partner_search_listings_org_id
    ON partner_search_listings (organisation_id);
CREATE INDEX IF NOT EXISTS idx_partner_search_listings_sector_action
    ON partner_search_listings (sector_code, action_code);
CREATE INDEX IF NOT EXISTS idx_partner_search_listings_poster_role
    ON partner_search_listings (poster_role);
CREATE INDEX IF NOT EXISTS idx_partner_search_listings_status_deadline
    ON partner_search_listings (status, application_deadline);
CREATE INDEX IF NOT EXISTS idx_partner_search_listings_target_countries
    ON partner_search_listings USING GIN (target_countries);
CREATE INDEX IF NOT EXISTS idx_partner_search_listings_required_partner_types
    ON partner_search_listings USING GIN (required_partner_types);
CREATE INDEX IF NOT EXISTS idx_partner_search_listings_working_languages
    ON partner_search_listings USING GIN (working_languages);

COMMENT ON TABLE partner_search_listings IS
    'Erasmus+ Partner Search listings across VET, SCH, ADU, YOU, and HED sectors for coordinators, hosts, and sending partners';

-- ------------------------------------------------------------------------------
-- 2. Partner Search Applications (Ortaklik Niyet ve Mandat Basvurulari)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS partner_search_applications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    listing_id UUID NOT NULL REFERENCES partner_search_listings(id) ON DELETE CASCADE,
    applicant_org_id UUID NOT NULL REFERENCES organisation(id) ON DELETE CASCADE,
    proposed_role VARCHAR(30) NOT NULL
        CHECK (proposed_role IN ('COORDINATOR', 'HOST', 'SENDING_PARTNER', 'PARTNER')),
    message TEXT NOT NULL,
    oid_snapshot VARCHAR(40),
    pif_summary JSONB NOT NULL DEFAULT '{}'::jsonb,
    status VARCHAR(20) NOT NULL DEFAULT 'PENDING'
        CHECK (status IN ('PENDING', 'ACCEPTED', 'DECLINED', 'WITHDRAWN')),
    decision_note TEXT,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT uq_partner_search_application_per_org UNIQUE (listing_id, applicant_org_id)
);

DROP TRIGGER IF EXISTS trg_partner_search_applications_updated_at ON partner_search_applications;
CREATE TRIGGER trg_partner_search_applications_updated_at
    BEFORE UPDATE ON partner_search_applications
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

CREATE INDEX IF NOT EXISTS idx_partner_search_apps_listing_id
    ON partner_search_applications (listing_id);
CREATE INDEX IF NOT EXISTS idx_partner_search_apps_applicant_org_id
    ON partner_search_applications (applicant_org_id);
CREATE INDEX IF NOT EXISTS idx_partner_search_apps_status
    ON partner_search_applications (status);

COMMENT ON TABLE partner_search_applications IS
    'Institutional partnership applications and mandate expressions linked to Partner Search listings';

-- ------------------------------------------------------------------------------
-- 3. Demand Pool Requests (Sifir Sonuctan Uretilen Acik Talep Havuzu)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS demand_pool_requests (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tracking_code VARCHAR(40) UNIQUE,
    requester_org_id UUID NOT NULL REFERENCES organisation(id) ON DELETE CASCADE,
    action_code VARCHAR(20) NOT NULL
        CHECK (action_code IN (
            'KA121-VET', 'KA122-VET',
            'KA121-SCH', 'KA122-SCH',
            'KA121-ADU', 'KA122-ADU',
            'KA131-HED',
            'KA151-YOU', 'KA152-YOU', 'KA153-YOU', 'KA154-YOU',
            'KA210-VET', 'KA210-SCH', 'KA210-ADU', 'KA210-YOU',
            'KA220-VET', 'KA220-SCH', 'KA220-ADU', 'KA220-YOU', 'KA220-HED'
        )),
    sector_code VARCHAR(10) NOT NULL
        CHECK (sector_code IN ('VET', 'SCH', 'ADU', 'YOU', 'HED')),
    sending_country VARCHAR(3) NOT NULL REFERENCES country_ref(code) ON UPDATE CASCADE,
    preferred_target_countries TEXT[] NOT NULL DEFAULT '{}',
    participant_type VARCHAR(40) NOT NULL,
    participant_count INTEGER NOT NULL
        CHECK (participant_count >= 1 AND participant_count <= 200),
    start_window VARCHAR(80),
    duration_days INTEGER NOT NULL
        CHECK (duration_days >= 1 AND duration_days <= 365),
    support_needs JSONB NOT NULL DEFAULT '{}'::jsonb,
    filter_snapshot JSONB NOT NULL DEFAULT '{}'::jsonb,
    source_context VARCHAR(40) NOT NULL DEFAULT 'DIRECTORY'
        CHECK (source_context IN ('MATCHING_ENGINE', 'DIRECTORY', 'PARTNER_SEARCH', 'MARKETPLACE', 'MANUAL')),
    notes TEXT,
    status VARCHAR(20) NOT NULL DEFAULT 'OPEN'
        CHECK (status IN ('OPEN', 'MATCHED', 'CLOSED')),
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

DROP TRIGGER IF EXISTS trg_demand_pool_requests_updated_at ON demand_pool_requests;
CREATE TRIGGER trg_demand_pool_requests_updated_at
    BEFORE UPDATE ON demand_pool_requests
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

CREATE INDEX IF NOT EXISTS idx_demand_pool_requests_requester_org_id
    ON demand_pool_requests (requester_org_id);
CREATE INDEX IF NOT EXISTS idx_demand_pool_requests_sector_action
    ON demand_pool_requests (sector_code, action_code);
CREATE INDEX IF NOT EXISTS idx_demand_pool_requests_sending_country
    ON demand_pool_requests (sending_country);
CREATE INDEX IF NOT EXISTS idx_demand_pool_requests_status
    ON demand_pool_requests (status);
CREATE INDEX IF NOT EXISTS idx_demand_pool_requests_preferred_countries
    ON demand_pool_requests USING GIN (preferred_target_countries);
CREATE INDEX IF NOT EXISTS idx_demand_pool_requests_support_needs
    ON demand_pool_requests USING GIN (support_needs);
CREATE INDEX IF NOT EXISTS idx_demand_pool_requests_filter_snapshot
    ON demand_pool_requests USING GIN (filter_snapshot);

COMMENT ON TABLE demand_pool_requests IS
    'Open mobility demand requests captured from zero-result searches or direct institutional submissions';

-- ------------------------------------------------------------------------------
-- 4. Demand Pool Offers (Kurumlarin Acik Taleplere Gonderdigi Teklifler)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS demand_pool_offers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    request_id UUID NOT NULL REFERENCES demand_pool_requests(id) ON DELETE CASCADE,
    responder_org_id UUID NOT NULL REFERENCES organisation(id) ON DELETE CASCADE,
    host_id UUID REFERENCES host_organisation(id) ON DELETE SET NULL,
    offer_message TEXT NOT NULL,
    proposed_dates VARCHAR(120),
    proposed_capacity INTEGER
        CHECK (proposed_capacity IS NULL OR proposed_capacity >= 1),
    status VARCHAR(20) NOT NULL DEFAULT 'SENT'
        CHECK (status IN ('SENT', 'ACCEPTED', 'REJECTED', 'WITHDRAWN')),
    decision_note TEXT,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

DROP TRIGGER IF EXISTS trg_demand_pool_offers_updated_at ON demand_pool_offers;
CREATE TRIGGER trg_demand_pool_offers_updated_at
    BEFORE UPDATE ON demand_pool_offers
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

CREATE INDEX IF NOT EXISTS idx_demand_pool_offers_request_id
    ON demand_pool_offers (request_id);
CREATE INDEX IF NOT EXISTS idx_demand_pool_offers_responder_org_id
    ON demand_pool_offers (responder_org_id);
CREATE INDEX IF NOT EXISTS idx_demand_pool_offers_host_id
    ON demand_pool_offers (host_id);
CREATE INDEX IF NOT EXISTS idx_demand_pool_offers_status
    ON demand_pool_offers (status);

COMMENT ON TABLE demand_pool_offers IS
    'Hosting and partnership offers submitted by organisations in response to open Demand Pool requests';
