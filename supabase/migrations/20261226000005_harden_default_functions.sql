-- ============================================================================
-- Migration: 20261226000005_harden_default_functions.sql
-- Project:   Sri Kumaran Furn and Sofas
-- Purpose:   Fix Supabase security advisor warnings 0028 & 0029 on the default
--            helper function public.rls_auto_enable() if it exists.
--            Safe no-op on vanilla Postgres or projects without that function.
-- Status:    PREPARED ONLY — Pending approval before applying to hosted Supabase
-- ============================================================================

DO $$
BEGIN
  IF EXISTS (
    SELECT 1
      FROM pg_proc p
      JOIN pg_namespace n ON n.oid = p.pronamespace
     WHERE n.nspname = 'public'
       AND p.proname = 'rls_auto_enable'
       AND p.pronargs = 0
  ) THEN
    EXECUTE 'REVOKE EXECUTE ON FUNCTION public.rls_auto_enable() FROM PUBLIC, anon, authenticated';
  END IF;
END
$$;
