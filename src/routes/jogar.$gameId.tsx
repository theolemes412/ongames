import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useRef, useState } from "react";
import { findGame } from "@/data/games";
import { buscarEnviado, opcoesEmulador } from "@/data/enviados";

export const Route = createFileRoute("/jogar/$gameId")({
  head: ({ params }) => {
    const game = findGame(params.gameId);
    const titulo = game ? `${game.titulo} — OldBrother Arcade` : "Jogo — OldBrother Arcade";
    const desc = game
      ? `${game.descricao} Jogue ${game.titulo} direto no navegador.`
      : "Jogue clássicos retrô direto no navegador.";
    return {
      meta: [
        { title: titulo },
        { name: "description", content: desc },
        { property: "og:title", content: titulo },
        { property: "og:description", content: desc },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary_large_image" },
      ],
    };
  },
  component: Jogar,
});

function Jogar() {
  const { gameId } = Route.useParams();
  const estatico = findGame(gameId);
  const [ligado, setLigado] = useState(false);
  const [coreEscolhido, setCoreEscolhido] = useState<string | null>(null);
  const frameRef = useRef<HTMLIFrameElement>(null);

  const { data: enviado, isLoading } = useQuery({
    queryKey: ["jogo-enviado", gameId],
    queryFn: () => buscarEnviado(gameId),
    enabled: !estatico,
  });

  const game = estatico ?? enviado ?? null;

  // Emulador escolhido pelo jogador (quando o cartucho roda via /emuladores/rom)
  const coreOriginal = (() => {
    if (!game?.entry) return null;
    const q = game.entry.split("?")[1];
    return q ? new URLSearchParams(q).get("core") : null;
  })();
  const opcoes = coreOriginal ? opcoesEmulador(coreOriginal) : [];
  const coreAtual = coreEscolhido ?? coreOriginal;

  const src = (() => {
    if (!game?.entry) return null;
    if (!coreAtual || coreAtual === coreOriginal) return game.entry;
    const [base, q] = game.entry.split("?");
    const p = new URLSearchParams(q);
    p.set("core", coreAtual);
    return `${base}?${p.toString()}`;
  })();

  const telaCheia = () => frameRef.current?.requestFullscreen?.();


  if (!game) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center gap-4 px-4 text-center">
        <span className="font-display text-[11px] text-magenta">
          {isLoading ? "CARREGANDO..." : "CARTUCHO NÃO ENCONTRADO"}
        </span>
        <Link to="/" className="font-terminal text-xl text-neon">
          ◀ voltar para a biblioteca
        </Link>
      </main>
    );
  }


  return (
    <main className="min-h-screen">
      <header className="border-b-2 border-border bg-background/95">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
          <Link to="/" className="font-display text-[10px] text-neon">
            ◀ VOLTAR
          </Link>
          <span className="font-terminal text-xl text-muted-foreground">
            {game.kind === "emulador" ? "EMULADOR" : "CARTUCHO"} / {game.id}
          </span>
        </div>
      </header>

      <div className="mx-auto max-w-6xl px-4 py-8">
        <h1 className="font-display text-lg text-neon text-neon-glow">{game.titulo}</h1>
        <p className="font-terminal mt-2 text-xl text-muted-foreground">
          {game.genero} • {game.ano} — {game.descricao}
        </p>

        <div className="panel scanlines mt-6 border-neon">
          <div className="crt-panel relative aspect-video w-full">
            {game.entry && ligado ? (
              <iframe
                ref={frameRef}
                key={coreAtual ?? "padrao"}
                src={src ?? undefined}
                title={game.titulo}
                className="absolute inset-0 h-full w-full border-0 bg-background"
                allow="fullscreen; gamepad; autoplay"
              />
            ) : (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-5 p-6 text-center">
                {game.entry ? (
                  <>
                    <span className="font-display blink-caret text-[11px] text-phosphor">
                      PRESS START
                    </span>
                    <button
                      onClick={() => setLigado(true)}
                      className="bevel font-display bg-neon px-6 py-4 text-[11px] text-background hover-lift"
                    >
                      ▶ LIGAR CONSOLE
                    </button>
                  </>
                ) : (
                  <>
                    <span className="font-display text-[11px] text-magenta">SLOT VAZIO</span>
                    <p className="font-terminal max-w-md text-xl text-muted-foreground">
                      Nenhum arquivo carregado ainda para este {game.kind === "emulador"
                        ? "emulador"
                        : "jogo"}.
                    </p>
                  </>
                )}
              </div>
            )}
          </div>
        </div>

        {game.entry ? (
          <div className="mt-4 flex flex-wrap gap-3">
            <button
              onClick={telaCheia}
              className="bevel font-display bg-secondary px-4 py-3 text-[10px] text-acid hover-lift"
            >
              ⛶ TELA CHEIA
            </button>
            <button
              onClick={() => {
                setLigado(false);
                setTimeout(() => setLigado(true), 60);
              }}
              className="bevel font-display bg-secondary px-4 py-3 text-[10px] text-magenta hover-lift"
            >
              ⟳ RESET
            </button>
            {opcoes.length > 0 ? (
              <label className="bevel flex items-center gap-3 bg-secondary px-4 py-2">
                <span className="font-display text-[9px] text-phosphor">EMULADOR</span>
                <select
                  value={coreAtual ?? ""}
                  onChange={(e) => {
                    setCoreEscolhido(e.target.value);
                    setLigado(false);
                    setTimeout(() => setLigado(true), 60);
                  }}
                  className="font-terminal bg-background px-2 py-1 text-xl text-neon outline-none"
                >
                  {opcoes.map((o) => (
                    <option key={o.core} value={o.core}>
                      {o.nome}
                    </option>
                  ))}
                </select>
              </label>
            ) : null}
          </div>
        ) : (
          <div className="panel mt-6 p-5">
            <h2 className="font-display text-[10px] text-acid">COMO CARREGAR</h2>
            <pre className="font-terminal mt-3 overflow-x-auto text-lg leading-tight text-muted-foreground">{`1. copie os arquivos para  public/${
              game.kind === "emulador" ? "emuladores" : "jogos"
            }/${game.id}/
2. em src/data/games.ts ajuste:
   entry: "/${game.kind === "emulador" ? "emuladores" : "jogos"}/${game.id}/index.html"
3. recarregue esta página e aperte START`}</pre>
          </div>
        )}
      </div>
    </main>
  );
}
