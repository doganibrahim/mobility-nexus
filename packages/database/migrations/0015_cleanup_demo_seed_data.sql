-- ==============================================================================
-- Migration: 0015_cleanup_demo_seed_data.sql
-- Purpose  : Safely remove synthetic/demo rows previously seeded by migrations
--            0009, 0010, and 0014 in existing PostgreSQL environments.
-- ==============================================================================

DELETE FROM cms_content_revision
WHERE id IN ('rev-init-01', 'rev-init-02');

DELETE FROM coordination_activity_log
WHERE id IN ('cal-01', 'cal-02');

DELETE FROM school_need_assessment
WHERE id IN ('sna-01', 'sna-02', 'sna-03', 'sna-04');

DELETE FROM school_coordination_status
WHERE id IN ('scs-01', 'scs-02', 'scs-03', 'scs-04');

DELETE FROM host_review_metric
WHERE id IN ('rev-bavaria-01', 'rev-bavaria-02', 'rev-technordic-01', 'rev-nordic-01');

DELETE FROM host_cancellation_policy
WHERE id IN ('pol-bavaria-01', 'pol-technordic-02', 'pol-nordic-03');

