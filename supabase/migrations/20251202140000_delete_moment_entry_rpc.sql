-- Soft delete moment entry with server timestamp (deleted_at = now()).

CREATE OR REPLACE FUNCTION public.delete_moment_entry(p_moment_entry_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path TO public
AS $$
DECLARE
  v_auth_user_id uuid;
BEGIN
  v_auth_user_id := auth.uid();

  IF v_auth_user_id IS NULL THEN
    RAISE EXCEPTION 'UNAUTHENTICATED';
  END IF;

  UPDATE moment_entries
  SET deleted_at = now()
  WHERE id = p_moment_entry_id
    AND auth_user_id = v_auth_user_id
    AND deleted_at IS NULL;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'MOMENT_ENTRY_NOT_FOUND';
  END IF;
END;
$$;

GRANT ALL ON FUNCTION public.delete_moment_entry(uuid) TO authenticated;
GRANT ALL ON FUNCTION public.delete_moment_entry(uuid) TO service_role;