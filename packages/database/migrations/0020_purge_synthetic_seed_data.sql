-- ==============================================================================
-- 0020_purge_synthetic_seed_data.sql
-- Migration: Comprehensive Purge of Synthetic / Mock Seed Records (PKG-EXP-33)
-- Project: ErasmusMobility / CAPPINNO Mobility Nexus
-- Purpose: Safely and idempotently remove all known dummy, mock, and broken seed
--          rows from existing PostgreSQL environments without touching real user
--          or verified European institutional records.
-- ==============================================================================

DO $$
BEGIN
    -- 1. Mobility Inquiries (mock / demo placement requests)
    IF EXISTS (
        SELECT 1 FROM information_schema.tables
        WHERE table_schema = 'public' AND table_name = 'mobility_inquiries'
    ) THEN
        DELETE FROM mobility_inquiries
        WHERE is_mock = TRUE
           OR id::text LIKE 'inq-mock-%'
           OR host_id::text IN (
                'demo-host-berlin',
                'demo-host-vienna',
                'demo-host-milan',
                'demo-host'
              )
           OR school_oid IN (
                'E10999001',
                'E10999002',
                'E10999003',
                'E102948219',
                'E10384729'
              )
           OR school_contact_email IN (
                'proje@kapadokyateknik.k12.tr',
                'erasmus@kapadokyateknik.k12.tr',
                'erasmus@seyrekmtal.k12.tr',
                'test@pendikmtal.k12.tr'
              );
    END IF;

    -- 2. Organisations (synthetic test schools & seed organisations)
    IF EXISTS (
        SELECT 1 FROM information_schema.tables
        WHERE table_schema = 'public' AND table_name = 'organisation'
    ) THEN
        DELETE FROM organisation
        WHERE id::text IN (
                'org-muit3f68-l8cn',
                'org-mu87yggg-6fdk',
                'a1b2c3d4-e5f6-4a5b-8c9d-0e1f2a3b4c5d',
                'demo-org-1',
                'org-oibmtal',
                'org-haydarpasa',
                'org-etimesgut',
                'org-bornova'
              )
           OR oid IN (
                'E102948219',
                'E10384729',
                'E10999001',
                'E10999002',
                'E10999003'
              )
           OR name LIKE '%[MOCK]%';
    END IF;

    -- 3. Host Organisations (delete synthetic/mock hosts; scrub fake phones/OID on real host-sp-* records)
    IF EXISTS (
        SELECT 1 FROM information_schema.tables
        WHERE table_schema = 'public' AND table_name = 'host_organisation'
    ) THEN
        DELETE FROM host_organisation
        WHERE id::text IN (
                'host-mvjgvj2n-jr8x',
                'host-mu87yrf5-l3vv',
                'demo-host-berlin',
                'demo-host-vienna',
                'demo-host-milan',
                'demo-host',
                'host-de-technordic',
                'host-es-iberia-vet',
                'host-it-meccatronica',
                'host-pl-silesia-green',
                'host-nl-rotterdam-port',
                'host-cz-bohemia-mech',
                'host-es-andalucia-gastro',
                'host-de-bavaria-digital',
                'host-de-bavaria',
                'host-fi-nordic',
                'host-it-mechatronics',
                'host-es-barcelona',
                'host-at-vienna',
                'host-fr-lyon',
                'host-de-stuttgart',
                'host-es-valencia',
                'host-nl-rotterdam',
                'admin-cappinno'
              )
           OR slug LIKE 'mock-%'
           OR name LIKE '[MOCK]%'
           OR contact_email LIKE '%@demo.example.eu';

        UPDATE host_organisation
        SET contact_phone = NULL
        WHERE contact_phone IN ('+49 30 1234567', '+49 30 12345678', '+34 954 123456');

        IF EXISTS (
            SELECT 1 FROM information_schema.columns
            WHERE table_schema = 'public'
              AND table_name = 'host_organisation'
              AND column_name = 'oid'
        ) THEN
            UPDATE host_organisation
            SET oid = NULL
            WHERE oid IN ('E10294819', 'E10887766', 'E10000000')
              AND slug LIKE '%euromind%';
        END IF;
    END IF;

    -- 4. Marketplace (synthetic courses, sessions, learning outcomes, job shadowing & applications)
    IF EXISTS (
        SELECT 1 FROM information_schema.tables
        WHERE table_schema = 'public' AND table_name = 'marketplace_applications'
    ) THEN
        DELETE FROM marketplace_applications
        WHERE id::text IN (
                'app-mkt-mu87knpz-jatj',
                'app-mkt-001',
                'app-mkt-002',
                'app-mkt-003'
              );
    END IF;

    IF EXISTS (
        SELECT 1 FROM information_schema.tables
        WHERE table_schema = 'public' AND table_name = 'course_sessions'
    ) THEN
        DELETE FROM course_sessions
        WHERE course_id::text IN (
                'crs-muc-01',
                'crs-hel-02',
                'crs-mil-03',
                'crs-vie-04',
                'crs-bcn-05',
                'crs-lyo-06'
              );
    END IF;

    IF EXISTS (
        SELECT 1 FROM information_schema.tables
        WHERE table_schema = 'public' AND table_name = 'course_learning_outcomes'
    ) THEN
        DELETE FROM course_learning_outcomes
        WHERE course_id::text IN (
                'crs-muc-01',
                'crs-hel-02',
                'crs-mil-03',
                'crs-vie-04',
                'crs-bcn-05',
                'crs-lyo-06'
              );
    END IF;

    IF EXISTS (
        SELECT 1 FROM information_schema.tables
        WHERE table_schema = 'public' AND table_name = 'courses'
    ) THEN
        DELETE FROM courses
        WHERE id::text IN (
                'crs-muc-01',
                'crs-hel-02',
                'crs-mil-03',
                'crs-vie-04',
                'crs-bcn-05',
                'crs-lyo-06'
              );
    END IF;

    IF EXISTS (
        SELECT 1 FROM information_schema.tables
        WHERE table_schema = 'public' AND table_name = 'job_shadowing_offers'
    ) THEN
        DELETE FROM job_shadowing_offers
        WHERE id::text IN (
                'jso-stu-01',
                'jso-val-02',
                'jso-hel-03',
                'jso-rot-04'
              );
    END IF;

    -- 5. School Coordination CRM & Need Assessments (0010 seed rows)
    IF EXISTS (
        SELECT 1 FROM information_schema.tables
        WHERE table_schema = 'public' AND table_name = 'coordination_activity_log'
    ) THEN
        DELETE FROM coordination_activity_log
        WHERE id::text IN ('cal-01', 'cal-02', 'cal-03');
    END IF;

    IF EXISTS (
        SELECT 1 FROM information_schema.tables
        WHERE table_schema = 'public' AND table_name = 'school_need_assessment'
    ) THEN
        DELETE FROM school_need_assessment
        WHERE id::text IN ('sna-01', 'sna-02', 'sna-03', 'sna-04');
    END IF;

    IF EXISTS (
        SELECT 1 FROM information_schema.tables
        WHERE table_schema = 'public' AND table_name = 'school_coordination_status'
    ) THEN
        DELETE FROM school_coordination_status
        WHERE id::text IN ('scs-01', 'scs-02', 'scs-03', 'scs-04');
    END IF;

    -- 6. Host Reviews & Cancellation Policies (0014 seed rows)
    IF EXISTS (
        SELECT 1 FROM information_schema.tables
        WHERE table_schema = 'public' AND table_name = 'host_review_metric'
    ) THEN
        DELETE FROM host_review_metric
        WHERE id::text IN (
                'rev-bavaria-01',
                'rev-bavaria-02',
                'rev-technordic-01',
                'rev-nordic-01',
                'rev-bav-01',
                'rev-bav-02',
                'rev-tech-01',
                'rev-nor-01',
                'rev-es-iberia-01'
              );
    END IF;

    IF EXISTS (
        SELECT 1 FROM information_schema.tables
        WHERE table_schema = 'public' AND table_name = 'host_cancellation_policy'
    ) THEN
        DELETE FROM host_cancellation_policy
        WHERE id::text IN (
                'pol-bavaria-01',
                'pol-technordic-02',
                'pol-nordic-03'
              );
    END IF;

    -- 7. Library Resources (broken local PDF/DOCX paths) & CMS Initial Revisions (0009 seed rows)
    IF EXISTS (
        SELECT 1 FROM information_schema.tables
        WHERE table_schema = 'public' AND table_name = 'library_resource'
    ) THEN
        DELETE FROM library_resource
        WHERE id::text IN (
                'doc-ka121-guide',
                'doc-ka122-guide',
                'doc-learning-agreement-template'
              )
           OR download_url LIKE '/guides/%'
           OR download_url LIKE '/templates/%';
    END IF;

    IF EXISTS (
        SELECT 1 FROM information_schema.tables
        WHERE table_schema = 'public' AND table_name = 'cms_content_revision'
    ) THEN
        DELETE FROM cms_content_revision
        WHERE id::text IN ('rev-init-01', 'rev-init-02');
    END IF;

    -- 8. Participant Preparation LMS & Mobility Dossiers (synthetic demo participants/dossiers)
    IF EXISTS (
        SELECT 1 FROM information_schema.tables
        WHERE table_schema = 'public' AND table_name = 'prep_completion'
    ) THEN
        DELETE FROM prep_completion
        WHERE assignment_id::text IN ('asg-01', 'asg-02', 'asg-03', 'asg-04', 'asg-05');
    END IF;

    IF EXISTS (
        SELECT 1 FROM information_schema.tables
        WHERE table_schema = 'public' AND table_name = 'prep_assignment'
    ) THEN
        DELETE FROM prep_assignment
        WHERE id::text IN ('asg-01', 'asg-02', 'asg-03', 'asg-04', 'asg-05')
           OR participant_id::text IN ('part-01', 'part-02', 'part-03', 'part-04', 'part-05');
    END IF;

    IF EXISTS (
        SELECT 1 FROM information_schema.tables
        WHERE table_schema = 'public' AND table_name = 'export_log'
    ) THEN
        DELETE FROM export_log
        WHERE dossier_id::text IN ('dos-01', 'dos-02');
    END IF;

    IF EXISTS (
        SELECT 1 FROM information_schema.tables
        WHERE table_schema = 'public' AND table_name = 'dossier_document'
    ) THEN
        DELETE FROM dossier_document
        WHERE dossier_id::text IN ('dos-01', 'dos-02');
    END IF;

    IF EXISTS (
        SELECT 1 FROM information_schema.tables
        WHERE table_schema = 'public' AND table_name = 'mobility_dossier'
    ) THEN
        DELETE FROM mobility_dossier
        WHERE id::text IN ('dos-01', 'dos-02');
    END IF;
END $$;
