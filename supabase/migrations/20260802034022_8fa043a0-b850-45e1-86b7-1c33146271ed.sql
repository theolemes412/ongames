CREATE TABLE public.jogos_enviados (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  titulo text NOT NULL,
  descricao text NOT NULL DEFAULT '',
  genero text NOT NULL DEFAULT 'Indie',
  ano text NOT NULL DEFAULT '',
  kind text NOT NULL DEFAULT 'web',
  entry text NOT NULL,
  cor smallint NOT NULL DEFAULT 1,
  created_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT ON public.jogos_enviados TO anon;
GRANT SELECT, INSERT ON public.jogos_enviados TO authenticated;
GRANT ALL ON public.jogos_enviados TO service_role;

ALTER TABLE public.jogos_enviados ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Qualquer um pode ver jogos enviados"
  ON public.jogos_enviados FOR SELECT TO anon, authenticated USING (true);

CREATE POLICY "Qualquer um pode enviar jogos"
  ON public.jogos_enviados FOR INSERT TO anon, authenticated WITH CHECK (true);

CREATE POLICY "Qualquer um pode subir arquivos de jogos"
  ON storage.objects FOR INSERT TO anon, authenticated
  WITH CHECK (bucket_id = 'jogos');