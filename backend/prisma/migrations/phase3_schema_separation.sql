-- Phase 3: Database Schema Separation
-- Industrial Intelligence 5.0
-- Date: 2026-01-02
--
-- This migration creates separate PostgreSQL schemas for bounded contexts:
-- - platform: Authentication, tenants, billing
-- - internal: Internal OS, CRM, support
-- - ai: AI conversations, signals
-- - shared: Cross-cutting concerns

-- ============================================
-- STEP 1: Create Schemas
-- ============================================

CREATE SCHEMA IF NOT EXISTS platform;
CREATE SCHEMA IF NOT EXISTS internal;
CREATE SCHEMA IF NOT EXISTS ai;
CREATE SCHEMA IF NOT EXISTS shared;

-- Grant usage to application role
GRANT USAGE ON SCHEMA platform TO current_user;
GRANT USAGE ON SCHEMA internal TO current_user;
GRANT USAGE ON SCHEMA ai TO current_user;
GRANT USAGE ON SCHEMA shared TO current_user;

-- ============================================
-- STEP 2: Set Search Path
-- ============================================
-- This ensures new tables are created in the correct schema
-- Application should set this per-connection based on context

-- Default search path includes public for backward compatibility
ALTER DATABASE CURRENT_DATABASE() SET search_path TO public, platform, internal, ai, shared;

-- ============================================
-- STEP 3: Create Views for Cross-Schema Access
-- ============================================

-- Platform views for tenant information (read-only for other schemas)
CREATE OR REPLACE VIEW shared.company_registry AS
SELECT 
    id,
    name,
    code,
    "industryId",
    "isActive",
    "createdAt"
FROM public."Company";

CREATE OR REPLACE VIEW shared.branch_registry AS
SELECT 
    id,
    name,
    code,
    "companyId",
    "isActive",
    "createdAt"
FROM public."Branch";

CREATE OR REPLACE VIEW shared.industry_registry AS
SELECT 
    id,
    name,
    code,
    description,
    "isActive"
FROM public."Industry";

-- ============================================
-- STEP 4: Row-Level Security Preparation
-- ============================================

-- Enable RLS on tenant-scoped tables
-- These policies will be enforced when RLS is enabled

-- Note: Full RLS implementation requires:
-- 1. Setting app.tenant_id on each connection
-- 2. Enabling RLS on each table
-- 3. Creating policies for each operation type

-- Example RLS setup for ProductionBatch (to be expanded):
-- ALTER TABLE public."ProductionBatch" ENABLE ROW LEVEL SECURITY;
-- CREATE POLICY tenant_isolation ON public."ProductionBatch"
--     USING ("branchId" = current_setting('app.tenant_id')::uuid);

-- ============================================
-- STEP 5: Function to Set Tenant Context
-- ============================================

CREATE OR REPLACE FUNCTION set_tenant_context(p_branch_id UUID)
RETURNS void AS $$
BEGIN
    PERFORM set_config('app.tenant_id', p_branch_id::text, true);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE FUNCTION get_tenant_context()
RETURNS UUID AS $$
BEGIN
    RETURN current_setting('app.tenant_id', true)::uuid;
EXCEPTION
    WHEN OTHERS THEN
        RETURN NULL;
END;
$$ LANGUAGE plpgsql;

-- ============================================
-- STEP 6: Audit Function for Schema Changes
-- ============================================

CREATE OR REPLACE FUNCTION log_schema_change()
RETURNS event_trigger AS $$
BEGIN
    INSERT INTO public."AuditLog" (
        id,
        action,
        resource,
        "resourceId",
        details,
        "createdAt"
    ) VALUES (
        gen_random_uuid(),
        'SCHEMA_CHANGE',
        tg_tag,
        NULL,
        json_build_object('command', tg_tag),
        NOW()
    );
END;
$$ LANGUAGE plpgsql;

-- Create event trigger for DDL changes (optional, requires superuser)
-- CREATE EVENT TRIGGER schema_change_audit ON ddl_command_end
--     EXECUTE FUNCTION log_schema_change();

-- ============================================
-- VERIFICATION
-- ============================================

-- List created schemas
SELECT schema_name 
FROM information_schema.schemata 
WHERE schema_name IN ('platform', 'internal', 'ai', 'shared');

-- List created views
SELECT table_schema, table_name, table_type
FROM information_schema.tables
WHERE table_schema = 'shared';
