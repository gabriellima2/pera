-- Daily entries: server-owned calendar date (America/Sao_Paulo).

CREATE OR REPLACE FUNCTION public.app_daily_entry_date()
RETURNS date
LANGUAGE sql
STABLE
SET search_path TO public
AS $$
  SELECT (timezone('America/Sao_Paulo', now()))::date;
$$;

DROP FUNCTION IF EXISTS public.create_daily_entry(text, date, text);

CREATE OR REPLACE FUNCTION public.create_daily_entry(p_emotion text, p_notes text)
RETURNS uuid
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path TO public
AS $$
DECLARE
  v_entry_id uuid;
  v_auth_user_id uuid;
  v_date date;
BEGIN
  v_auth_user_id := auth.uid();
  v_date := app_daily_entry_date();

  IF v_auth_user_id IS NULL THEN
    RAISE EXCEPTION 'UNAUTHENTICATED';
  END IF;

  IF EXISTS (
    SELECT 1
    FROM daily_entries de
    WHERE de.auth_user_id = v_auth_user_id
      AND de.date = v_date
      AND de.deleted_at IS NULL
  ) THEN
    RAISE EXCEPTION 'ALREADY_EXISTS';
  END IF;

  INSERT INTO daily_entries (
    emotion,
    date,
    notes,
    auth_user_id
  )
  VALUES (
    p_emotion,
    v_date,
    p_notes,
    v_auth_user_id
  )
  RETURNING id INTO v_entry_id;

  RETURN v_entry_id;
END;
$$;

CREATE OR REPLACE FUNCTION public.get_today_daily_entry()
RETURNS TABLE (id uuid, emotion text)
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path TO public
AS $$
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'UNAUTHENTICATED';
  END IF;

  RETURN QUERY
  SELECT de.id, de.emotion
  FROM daily_entries de
  WHERE de.auth_user_id = auth.uid()
    AND de.date = app_daily_entry_date()
    AND de.deleted_at IS NULL
  LIMIT 1;
END;
$$;

GRANT ALL ON FUNCTION public.create_daily_entry(text, text) TO anon;
GRANT ALL ON FUNCTION public.create_daily_entry(text, text) TO authenticated;
GRANT ALL ON FUNCTION public.create_daily_entry(text, text) TO service_role;

GRANT ALL ON FUNCTION public.get_today_daily_entry() TO anon;
GRANT ALL ON FUNCTION public.get_today_daily_entry() TO authenticated;
GRANT ALL ON FUNCTION public.get_today_daily_entry() TO service_role;