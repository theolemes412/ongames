-- Table: validated public inserts
ALTER TABLE public.jogos_enviados
  ADD CONSTRAINT jogos_enviados_slug_chk CHECK (slug ~ '^[a-z0-9][a-z0-9-]{0,60}$'),
  ADD CONSTRAINT jogos_enviados_titulo_chk CHECK (char_length(btrim(titulo)) BETWEEN 1 AND 80),
  ADD CONSTRAINT jogos_enviados_descricao_chk CHECK (char_length(descricao) <= 300),
  ADD CONSTRAINT jogos_enviados_genero_chk CHECK (char_length(genero) <= 30),
  ADD CONSTRAINT jogos_enviados_ano_chk CHECK (ano ~ '^[0-9]{4}$'),
  ADD CONSTRAINT jogos_enviados_kind_chk CHECK (kind IN ('web','emulador')),
  ADD CONSTRAINT jogos_enviados_cor_chk CHECK (cor BETWEEN 1 AND 5),
  ADD CONSTRAINT jogos_enviados_entry_chk CHECK (
    char_length(entry) <= 2000
    AND entry !~ '\.\.'
    AND (entry LIKE '/api/public/jogos/%' OR entry LIKE '/emuladores/%')
  );

DROP POLICY IF EXISTS "Qualquer um pode enviar jogos" ON public.jogos_enviados;
CREATE POLICY "Envios validados da comunidade"
  ON public.jogos_enviados
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (
    slug ~ '^[a-z0-9][a-z0-9-]{0,60}$'
    AND char_length(btrim(titulo)) BETWEEN 1 AND 80
    AND char_length(descricao) <= 300
    AND char_length(genero) <= 30
    AND ano ~ '^[0-9]{4}$'
    AND kind IN ('web','emulador')
    AND cor BETWEEN 1 AND 5
    AND char_length(entry) <= 2000
    AND entry !~ '\.\.'
    AND (entry LIKE '/api/public/jogos/%' OR entry LIKE '/emuladores/%')
  );

-- No public UPDATE/DELETE policies: writes other than validated inserts are denied.

-- Storage: tighten uploads and add explicit owner-scoped read/manage policies
DROP POLICY IF EXISTS "Qualquer um pode subir arquivos de jogos" ON storage.objects;

CREATE POLICY "Upload validado no bucket jogos"
  ON storage.objects
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (
    bucket_id = 'jogos'
    AND name !~ '\.\.'
    AND char_length(name) <= 512
    AND name ~ '^[A-Za-z0-9._\-/ ()]+$'
    AND lower(storage.extension(name)) NOT IN (
      'php','phtml','exe','sh','bat','cmd','com','dll','jar','msi','py','rb','pl','cgi'
    )
  );

CREATE POLICY "Dono ve seus arquivos de jogos"
  ON storage.objects
  FOR SELECT
  TO authenticated
  USING (bucket_id = 'jogos' AND owner = auth.uid());

CREATE POLICY "Dono atualiza seus arquivos de jogos"
  ON storage.objects
  FOR UPDATE
  TO authenticated
  USING (bucket_id = 'jogos' AND owner = auth.uid())
  WITH CHECK (bucket_id = 'jogos' AND owner = auth.uid());

CREATE POLICY "Dono apaga seus arquivos de jogos"
  ON storage.objects
  FOR DELETE
  TO authenticated
  USING (bucket_id = 'jogos' AND owner = auth.uid());