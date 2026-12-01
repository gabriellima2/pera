-- Tabelas exigem sessão authenticated (RLS); remover privilégios do role anon.

REVOKE ALL ON TABLE public.auth_users FROM anon;
REVOKE ALL ON TABLE public.daily_entries FROM anon;
REVOKE ALL ON TABLE public.moment_entries FROM anon;
REVOKE ALL ON TABLE public.situations FROM anon;