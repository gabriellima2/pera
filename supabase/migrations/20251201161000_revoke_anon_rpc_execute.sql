-- RPCs exigem sessão; remover EXECUTE do role anon em ambientes já migrados.

DO $migration$
BEGIN
  IF to_regprocedure('public.create_daily_entry(text, date, text)') IS NOT NULL THEN
    REVOKE ALL ON FUNCTION public.create_daily_entry(text, date, text) FROM anon;
  END IF;

  IF to_regprocedure('public.create_daily_entry(text, text)') IS NOT NULL THEN
    REVOKE ALL ON FUNCTION public.create_daily_entry(text, text) FROM anon;
  END IF;

  IF to_regprocedure('public.get_today_daily_entry()') IS NOT NULL THEN
    REVOKE ALL ON FUNCTION public.get_today_daily_entry() FROM anon;
  END IF;

  REVOKE ALL ON FUNCTION public.create_moment_entry(text, uuid, text, date, text) FROM anon;
  REVOKE ALL ON FUNCTION public.edit_moment_entry(uuid, text, uuid, text, date, text) FROM anon;
  REVOKE ALL ON FUNCTION public.handle_new_auth_user() FROM anon;
END $migration$;