DROP POLICY IF EXISTS "Qualquer um pode ver jogos enviados" ON public.jogos_enviados;

CREATE POLICY "Qualquer um pode ver jogos enviados"
  ON public.jogos_enviados
  FOR SELECT
  TO anon, authenticated
  USING (
    entry <> ''
    AND kind = ANY (ARRAY['web'::text, 'emulador'::text])
  );