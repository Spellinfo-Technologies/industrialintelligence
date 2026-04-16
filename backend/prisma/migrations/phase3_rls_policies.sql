-- Phase 3: Row-Level Security Policies
-- Industrial Intelligence 5.0
-- Date: 2026-01-02
--
-- This migration enables RLS on tenant-scoped tables and creates
-- policies for automatic tenant isolation at the database level.

-- ============================================
-- PREREQUISITE: Set tenant context before queries
-- ============================================
-- Application must call: SELECT set_tenant_context('branch-uuid');
-- before any queries that should be tenant-scoped.

-- ============================================
-- ENABLE RLS ON TENANT-SCOPED TABLES
-- ============================================

-- Production & Manufacturing
ALTER TABLE public."ProductionBatch" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."ProductionOrder" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."Machine" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."MachineOEE" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."ShiftLog" ENABLE ROW LEVEL SECURITY;

-- Staff & Attendance
ALTER TABLE public."Staff" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."StaffAttendance" ENABLE ROW LEVEL SECURITY;

-- Quality Control
ALTER TABLE public."QCTest" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."QCResult" ENABLE ROW LEVEL SECURITY;

-- Sales & CRM
ALTER TABLE public."Customer" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."Lead" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."Invoice" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."ProformaInvoice" ENABLE ROW LEVEL SECURITY;

-- Inventory & Supply Chain
ALTER TABLE public."Material" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."MaterialStock" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."Part" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."PartStock" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."Supplier" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."PurchaseOrder" ENABLE ROW LEVEL SECURITY;

-- Dispatch
ALTER TABLE public."Dispatch" ENABLE ROW LEVEL SECURITY;

-- Reel Management (Corrugation)
ALTER TABLE public."Reel" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."ReelStockOut" ENABLE ROW LEVEL SECURITY;

-- Analytics & Monitoring
ALTER TABLE public."DailyKpiSnapshot" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."CostVariance" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."EnergyReading" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."Alert" ENABLE ROW LEVEL SECURITY;

-- Audit & Webhooks
ALTER TABLE public."AuditLog" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."Webhook" ENABLE ROW LEVEL SECURITY;

-- ============================================
-- CREATE TENANT ISOLATION POLICIES
-- ============================================

-- Template policy creation function
CREATE OR REPLACE FUNCTION create_tenant_policy(table_name TEXT)
RETURNS void AS $$
BEGIN
    EXECUTE format('
        CREATE POLICY tenant_isolation_%s ON public.%I
        FOR ALL
        USING ("branchId" = get_tenant_context())
        WITH CHECK ("branchId" = get_tenant_context())
    ', replace(table_name, '"', ''), table_name);
END;
$$ LANGUAGE plpgsql;

-- Create policies for all tenant-scoped tables
DO $$
DECLARE
    tables TEXT[] := ARRAY[
        '"ProductionBatch"', '"ProductionOrder"', '"Machine"', '"MachineOEE"',
        '"ShiftLog"', '"Staff"', '"StaffAttendance"', '"QCTest"', '"QCResult"',
        '"Customer"', '"Lead"', '"Invoice"', '"ProformaInvoice"',
        '"Material"', '"MaterialStock"', '"Part"', '"PartStock"',
        '"Supplier"', '"PurchaseOrder"', '"Dispatch"',
        '"Reel"', '"ReelStockOut"',
        '"DailyKpiSnapshot"', '"CostVariance"', '"EnergyReading"',
        '"Alert"', '"AuditLog"', '"Webhook"'
    ];
    t TEXT;
BEGIN
    FOREACH t IN ARRAY tables
    LOOP
        BEGIN
            PERFORM create_tenant_policy(t);
            RAISE NOTICE 'Created policy for %', t;
        EXCEPTION WHEN OTHERS THEN
            RAISE NOTICE 'Skipped % (may not exist or policy exists)', t;
        END;
    END LOOP;
END;
$$;

-- ============================================
-- BYPASS POLICIES FOR ADMIN OPERATIONS
-- ============================================

-- Create admin role that bypasses RLS
-- (Only for internal operations like migrations, reports)
DO $$
BEGIN
    IF NOT EXISTS (SELECT FROM pg_roles WHERE rolname = 'admin_bypass') THEN
        CREATE ROLE admin_bypass;
    END IF;
END;
$$;

-- Grant bypass to admin role
ALTER ROLE admin_bypass BYPASSRLS;

-- ============================================
-- VERIFICATION QUERIES
-- ============================================

-- List tables with RLS enabled
SELECT 
    schemaname,
    tablename,
    rowsecurity
FROM pg_tables
WHERE schemaname = 'public'
  AND rowsecurity = true
ORDER BY tablename;

-- List policies
SELECT 
    schemaname,
    tablename,
    policyname,
    permissive,
    roles,
    cmd
FROM pg_policies
WHERE schemaname = 'public'
ORDER BY tablename;
