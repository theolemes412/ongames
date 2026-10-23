import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { listarEnviados } from "@/data/enviados";
import { GameCard } from "@/components/GameCard";

export const Route = createFileRoute("/comunidade")({
  head: () => ({
    meta: [
      { title: "Jogos da comunidade — OldBrother Arcade" },
      {
        name: "description",
        content: "Todos os jogos, ROMs e ISOs enviados pelos jogadores do OldBrother Arcade, jogáveis no navegador.",
      },
      { property: "og:title", content: "Jogos da comunidade — OldBrother Arcade" },
      { property: "og:description", content: "Cartuchos enviados pela galera, prontos para jogar na web." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Comunidade,
});

function Comunidade() {
  const { data: enviados = [], isLoading } = useQuery({
    queryKey: ["jogos-enviados"],
    queryFn: listarEnviados,
  });

  return (
    <main className="min-h-screen">
      <header className="border-b-2 border-border bg-background/95">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
          <Link to="/" className="font-display text-[10px] text-neon">
            ◀ VOLTAR
          </Link>
          <Link
            to="/enviar"
            className="bevel font-display bg-neon px-4 py-2 text-[10px] text-background hover-lift"
          >
            ▲ ENVIAR JOGO
          </Link>
        </div>
      </header>
      <section className="mx-auto max-w-6xl px-4 py-10">
        <h1 className="font-display text-lg text-phosphor">JOGOS DA COMUNIDADE</h1>
        <p className="font-terminal mt-3 text-xl text-muted-foreground">
          Só cartuchos enviados pela galera. {enviados.length} jogo(s) no ar.
        </p>
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {enviados.map((g) => (
            <GameCard key={g.id} game={g} />
          ))}
        </div>
        {isLoading && <p className="font-terminal mt-6 text-xl text-muted-foreground">Carregando...</p>}
        {!isLoading && enviados.length === 0 && (
          <p className="font-terminal mt-6 text-xl text-muted-foreground">
            Nenhum cartucho enviado ainda. Seja o primeiro!
          </p>
        )}
      </section>
    </main>
  );
}
