import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useRef, useState } from "react";
import JSZip from "jszip";
import { supabase } from "@/integrations/supabase/client";
import { sistemas, gerarSlug } from "@/data/enviados";

export const Route = createFileRoute("/enviar")({
  head: () => ({
    meta: [
      { title: "Enviar jogo — OldBrother Arcade" },
      {
        name: "description",
        content:
          "Envie o seu jogo, ISO, ROM ou pasta de arquivos e ele fica jogável no navegador para todo mundo no OldBrother Arcade.",
      },
      { property: "og:title", content: "Enviar jogo — OldBrother Arcade" },
      {
        property: "og:description",
        content: "Suba jogos, ROMs e ISOs e deixe qualquer pessoa jogar direto no navegador.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Enviar,
});

function Enviar() {
  const navigate = useNavigate();
  const inputRef = useRef<HTMLInputElement>(null);
  const pastaRef = useRef<HTMLInputElement>(null);

  const [titulo, setTitulo] = useState("");
  const [descricao, setDescricao] = useState("");
  const [genero, setGenero] = useState("Arcade");
  const [ano, setAno] = useState("");
  const [sistema, setSistema] = useState("web");
  const [arquivos, setArquivos] = useState<File[]>([]);
  const [progresso, setProgresso] = useState(0);
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  const ehWeb = sistema === "web";
  const ehDos = sistema === "dos";
  const core = sistemas.find((s) => s.id === sistema)?.core ?? null;

  const escolher = (lista: FileList | null) => {
    setErro(null);
    setArquivos(lista ? Array.from(lista) : []);
  };

  const enviar = async (e: React.FormEvent) => {
    e.preventDefault();
    setErro(null);

    if (!titulo.trim()) return setErro("Dê um nome ao jogo.");
    if (arquivos.length === 0) return setErro("Escolha os arquivos do jogo.");

    const caminhos = arquivos.map(
      (f) => (f as File & { webkitRelativePath?: string }).webkitRelativePath || f.name,
    );

    let entradaRelativa = "";
    if (ehWeb) {
      const idx = caminhos.findIndex((c) => c.toLowerCase().endsWith("index.html"));
      if (idx === -1) return setErro("A pasta precisa ter um arquivo index.html.");
      entradaRelativa = caminhos[idx]!;
    } else if (ehDos) {
      if (arquivos.length !== 1) return setErro("Envie um único arquivo .exe do jogo de DOS.");
      if (!caminhos[0]!.toLowerCase().endsWith(".exe")) {
        return setErro("O arquivo precisa ser um .exe de jogo de DOS (PC antigo).");
      }
      entradaRelativa = "jogo.zip";
    } else {
      if (arquivos.length !== 1) return setErro("Para emulador, envie um único arquivo de ROM/ISO.");
      entradaRelativa = caminhos[0]!;
    }

    const slug = gerarSlug(titulo);
    setEnviando(true);
    setProgresso(0);

    try {
      if (ehDos) {
        // O emulador de DOS roda a pasta do jogo em zip: compactamos o .exe aqui mesmo.
        const exe = arquivos[0]!;
        const zip = new JSZip();
        zip.file(exe.name.replace(/[^\w.\- ()]/g, "_"), exe);
        const blob = await zip.generateAsync(
          { type: "blob", compression: "DEFLATE" },
          (meta) => setProgresso(Math.round(meta.percent * 0.5)),
        );
        const { error } = await supabase.storage
          .from("jogos")
          .upload(`${slug}/jogo.zip`, blob, { contentType: "application/zip" });
        if (error) throw error;
        setProgresso(100);
      } else {
        for (let i = 0; i < arquivos.length; i++) {
          const destino = `${slug}/${caminhos[i]}`;
          const { error } = await supabase.storage.from("jogos").upload(destino, arquivos[i]!, {
            contentType: arquivos[i]!.type || "application/octet-stream",
          });
          if (error) throw error;
          setProgresso(Math.round(((i + 1) / arquivos.length) * 100));
        }
      }

      const base = `/api/public/jogos/${slug}/${entradaRelativa
        .split("/")
        .map(encodeURIComponent)
        .join("/")}`;

      const entry = ehWeb
        ? base
        : `/emuladores/rom/index.html?core=${core}&rom=${encodeURIComponent(
            base,
          )}&nome=${encodeURIComponent(titulo)}`;

      const { error } = await supabase.from("jogos_enviados").insert({
        slug,
        titulo: titulo.trim(),
        descricao: descricao.trim() || "Enviado pela galera do arcade.",
        genero: genero.trim() || "Indie",
        ano: ano.trim() || String(new Date().getFullYear()),
        kind: ehWeb ? "web" : "emulador",
        entry,
        cor: ((slug.length % 5) + 1) as number,
      });
      if (error) throw error;

      navigate({ to: "/jogar/$gameId", params: { gameId: slug } });
    } catch (err) {
      setErro(err instanceof Error ? err.message : "Falha ao enviar os arquivos.");
      setEnviando(false);
    }
  };

  return (
    <main className="min-h-screen">
      <header className="border-b-2 border-border bg-background/95">
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-4 px-4 py-3">
          <Link to="/" className="font-display text-[10px] text-neon">
            ◀ VOLTAR
          </Link>
          <span className="font-terminal text-xl text-muted-foreground">upload de cartucho</span>
        </div>
      </header>

      <div className="mx-auto max-w-4xl px-4 py-10">
        <h1 className="font-display text-lg text-neon text-neon-glow">ENVIAR JOGO</h1>
        <p className="font-terminal mt-3 text-xl text-muted-foreground">
          Mande a pasta do jogo (com index.html), a ROM ou a ISO. Assim que subir, o cartucho
          aparece na biblioteca e qualquer um pode jogar.
        </p>

        <form onSubmit={enviar} className="panel mt-6 flex flex-col gap-5 p-5">
          <Campo label="NOME DO JOGO">
            <input
              value={titulo}
              onChange={(e) => setTitulo(e.target.value)}
              maxLength={80}
              className="font-terminal w-full bg-secondary px-3 py-2 text-xl outline-none focus:ring-2 focus:ring-neon"
              placeholder="Snake Attack"
            />
          </Campo>

          <Campo label="DESCRIÇÃO">
            <textarea
              value={descricao}
              onChange={(e) => setDescricao(e.target.value)}
              maxLength={300}
              rows={3}
              className="font-terminal w-full bg-secondary px-3 py-2 text-xl outline-none focus:ring-2 focus:ring-neon"
              placeholder="A cobrinha clássica que comia o recreio inteiro."
            />
          </Campo>

          <div className="grid gap-5 sm:grid-cols-2">
            <Campo label="GÊNERO">
              <input
                value={genero}
                onChange={(e) => setGenero(e.target.value)}
                maxLength={30}
                className="font-terminal w-full bg-secondary px-3 py-2 text-xl outline-none focus:ring-2 focus:ring-neon"
              />
            </Campo>
            <Campo label="ANO">
              <input
                value={ano}
                onChange={(e) => setAno(e.target.value)}
                maxLength={4}
                className="font-terminal w-full bg-secondary px-3 py-2 text-xl outline-none focus:ring-2 focus:ring-neon"
                placeholder="1997"
              />
            </Campo>
          </div>

          <Campo label="SISTEMA">
            <select
              value={sistema}
              onChange={(e) => {
                setSistema(e.target.value);
                setArquivos([]);
              }}
              className="font-terminal w-full bg-secondary px-3 py-2 text-xl outline-none focus:ring-2 focus:ring-neon"
            >
              {sistemas.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.nome}
                </option>
              ))}
            </select>
          </Campo>

          <Campo
            label={ehWeb ? "PASTA DO JOGO" : ehDos ? "ARQUIVO .EXE (JOGO DE DOS)" : "ARQUIVO DA ROM / ISO"}
          >
            {ehWeb ? (
              <div className="flex flex-wrap gap-3">
                <input
                  ref={pastaRef}
                  type="file"
                  hidden
                  multiple
                  // @ts-expect-error atributo nativo de upload de pasta
                  webkitdirectory=""
                  directory=""
                  onChange={(e) => escolher(e.target.files)}
                />
                <input
                  ref={inputRef}
                  type="file"
                  hidden
                  multiple
                  onChange={(e) => escolher(e.target.files)}
                />
                <button
                  type="button"
                  onClick={() => pastaRef.current?.click()}
                  className="bevel font-display bg-secondary px-4 py-3 text-[10px] text-acid hover-lift"
                >
                  📁 ESCOLHER PASTA
                </button>
                <button
                  type="button"
                  onClick={() => inputRef.current?.click()}
                  className="bevel font-display bg-secondary px-4 py-3 text-[10px] text-magenta hover-lift"
                >
                  ＋ ARQUIVOS SOLTOS
                </button>
              </div>
            ) : (
              <input
                type="file"
                accept={ehDos ? ".exe" : undefined}
                onChange={(e) => escolher(e.target.files)}
                className="font-terminal w-full bg-secondary px-3 py-2 text-lg"
              />
            )}
            {arquivos.length > 0 && (
              <p className="font-terminal mt-2 text-lg text-phosphor">
                {arquivos.length} arquivo(s) •{" "}
                {(arquivos.reduce((t, f) => t + f.size, 0) / 1024 / 1024).toFixed(1)} MB
              </p>
            )}
          </Campo>

          {erro && (
            <p className="font-terminal bevel bg-secondary px-3 py-2 text-lg text-magenta">
              {erro}
            </p>
          )}

          {enviando && (
            <div className="bevel h-4 w-full bg-secondary">
              <div className="h-full bg-neon transition-all" style={{ width: `${progresso}%` }} />
            </div>
          )}

          <button
            type="submit"
            disabled={enviando}
            className="bevel font-display bg-neon px-5 py-4 text-[11px] text-background hover-lift disabled:opacity-60"
          >
            {enviando ? `SUBINDO ${progresso}%` : "▲ ENVIAR CARTUCHO"}
          </button>

          <p className="font-terminal text-lg text-muted-foreground">
            Envie apenas arquivos que você tem direito de compartilhar. Arquivos muito grandes
            podem ser recusados pelo servidor.
          </p>
        </form>
      </div>
    </main>
  );
}

function Campo({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="font-display block text-[10px] text-acid">{label}</span>
      <div className="mt-2">{children}</div>
    </label>
  );
}
