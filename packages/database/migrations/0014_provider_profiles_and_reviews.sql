-- ==============================================================================
-- 0014_provider_profiles_and_reviews.sql
-- Migration: Comprehensive Provider Profiles, Cancellation Policies & 5-Dimensional Review Assessment (PKG-IMP-05)
-- Project: CAPPINNO Mobility Nexus (EMaaS)
-- ==============================================================================

-- 1. Host Cancellation Policy Table
CREATE TABLE IF NOT EXISTS host_cancellation_policy (
    id VARCHAR(100) PRIMARY KEY,
    host_id VARCHAR(100) NOT NULL,
    policy_type VARCHAR(50) NOT NULL DEFAULT 'FLEXIBLE'
        CHECK (policy_type IN ('FLEXIBLE', 'MODERATE', 'STRICT', 'CUSTOM')),
    refund_percentage_full NUMERIC(5, 2) NOT NULL DEFAULT 100.00,
    days_before_full_refund INTEGER NOT NULL DEFAULT 30,
    refund_percentage_partial NUMERIC(5, 2) NOT NULL DEFAULT 50.00,
    days_before_partial_refund INTEGER NOT NULL DEFAULT 14,
    force_majeure_covered BOOLEAN NOT NULL DEFAULT TRUE,
    policy_details_tr TEXT,
    policy_details_en TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_cancellation_policy_host ON host_cancellation_policy(host_id);

-- 2. Host Review Metric Table (5-Dimensional Assessment: Response Time, Communication, Service Delivery, Programme Alignment, Problem Solving)
CREATE TABLE IF NOT EXISTS host_review_metric (
    id VARCHAR(100) PRIMARY KEY,
    host_id VARCHAR(100) NOT NULL,
    school_name VARCHAR(255) NOT NULL,
    school_oid VARCHAR(50),
    project_type VARCHAR(50) NOT NULL DEFAULT 'KA121',
    mobility_year INTEGER NOT NULL DEFAULT 2025,
    overall_score NUMERIC(3, 2) NOT NULL,
    response_time_score NUMERIC(3, 2) NOT NULL CHECK (response_time_score BETWEEN 1.0 AND 5.0),
    communication_score NUMERIC(3, 2) NOT NULL CHECK (communication_score BETWEEN 1.0 AND 5.0),
    service_delivery_score NUMERIC(3, 2) NOT NULL CHECK (service_delivery_score BETWEEN 1.0 AND 5.0),
    programme_alignment_score NUMERIC(3, 2) NOT NULL CHECK (programme_alignment_score BETWEEN 1.0 AND 5.0),
    problem_solving_score NUMERIC(3, 2) NOT NULL CHECK (problem_solving_score BETWEEN 1.0 AND 5.0),
    comment TEXT,
    verified_mobility BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_host_review_host ON host_review_metric(host_id);
CREATE INDEX IF NOT EXISTS idx_host_review_year ON host_review_metric(mobility_year);
