import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { games, emuladores } from "@/data/games";
import { listarEnviados } from "@/data/enviados";
import { GameCard } from "@/components/GameCard";
import { AdBanner } from "@/components/AdBanner";
import { ADSENSE_SLOT_LATERAL, ADSENSE_SLOT_CANTO } from "@/data/ads";


export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "OldBrother Arcade — Jogos retrô dos anos 90 e 2000 no navegador" },
      {
        name: "description",
        content:
          "Fliperama online estilo anos 90/2000: escolha um card, aperte JOGAR e rode o jogo direto no navegador. Com espaço reservado para emuladores.",
      },
      { property: "og:title", content: "OldBrother Arcade — Fliperama retrô no navegador" },
      {
        property: "og:description",
        content: "Cards de jogos clássicos jogáveis na web, com slots para emuladores.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  const { data: enviados = [], isLoading } = useQuery({
    queryKey: ["jogos-enviados"],
    queryFn: listarEnviados,
  });

  return (
    <main className="min-h-screen">
      <Header />
      <Hero />
      <Marquee />

      <div className="mx-auto max-w-6xl lg:flex lg:gap-8">
        <div className="min-w-0 flex-1">
      <section id="jogos" className="px-4 py-14">
        <SectionTitle numero="01" titulo="BIBLIOTECA DE JOGOS" cor="text-neon" />
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[...enviados.slice(0, 6), ...games].map((g) => (
            <GameCard key={g.id} game={g} />
          ))}
        </div>
      </section>

      <section id="enviados" className="px-4 pb-16">
        <SectionTitle numero="02" titulo="ENVIADOS PELA GALERA" cor="text-phosphor" />
        <div className="mt-3 flex flex-wrap items-center justify-between gap-4">
          <p className="font-terminal max-w-2xl text-xl text-muted-foreground">
            Qualquer um pode subir um jogo, ROM ou ISO e ele fica jogável aqui na hora.
          </p>
          <Link
            to="/enviar"
            className="bevel font-display bg-neon px-4 py-3 text-[10px] text-background hover-lift"
          >
            ▲ ENVIAR JOGO
          </Link>
        </div>
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {enviados.map((g) => (
            <GameCard key={g.id} game={g} />
          ))}
        </div>
        {!isLoading && enviados.length === 0 && (
          <p className="font-terminal mt-6 text-xl text-muted-foreground">
            Nenhum cartucho enviado ainda. Seja o primeiro!
          </p>
        )}
      </section>

      <section id="emuladores" className="px-4 pb-16">
        <SectionTitle numero="03" titulo="EMULADORES" cor="text-magenta" />
        <p className="font-terminal mt-3 max-w-2xl text-xl text-muted-foreground">
          Os emuladores já estão embutidos no site: envie uma ROM ou ISO na página de envio e o
          jogo roda direto no navegador, sem instalar nada.
        </p>
        {emuladores.length > 0 && (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {emuladores.map((g) => (
              <GameCard key={g.id} game={g} />
            ))}
          </div>
        )}
      </section>
        </div>

        <aside className="hidden w-60 shrink-0 px-4 py-14 lg:block">
          <div className="sticky top-20 flex flex-col gap-6">
            <AdBanner slot={ADSENSE_SLOT_LATERAL} rotulo="PUBLICIDADE" className="min-h-64" />
            <div className="panel p-4">
              <span className="font-display text-[9px] text-acid">DICA DO IRMÃO MAIS VELHO</span>
              <p className="font-terminal mt-2 text-lg leading-tight text-muted-foreground">
                Salve o site nos favoritos e volte sempre: cartucho novo toda semana.
              </p>
            </div>
          </div>
        </aside>
      </div>

      <div className="fixed bottom-3 right-3 z-30 w-56 sm:w-64">
        <AdBanner slot={ADSENSE_SLOT_CANTO} rotulo="PUBLICIDADE" className="min-h-40" />
      </div>

      <Footer />
    </main>
  );
}

function Header() {
  return (
    <header className="sticky top-0 z-20 border-b-2 border-border bg-background/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
        <Link to="/" className="font-display text-[13px] text-neon text-neon-glow">
          OLD<span className="text-magenta text-magenta-glow">BROTHER</span>
        </Link>
        <nav className="font-terminal flex gap-5 text-xl">
          <a href="#jogos" className="hover:text-neon">
            jogos
          </a>
          <a href="#emuladores" className="hover:text-magenta">
            emuladores
          </a>
          <Link to="/comunidade" className="hover:text-phosphor">
            comunidade
          </Link>
          <Link to="/enviar" className="text-phosphor hover:text-neon">
            enviar
          </Link>
          <a href="#sobre" className="hover:text-acid">
            sobre
          </a>

        </nav>
      </div>
    </header>
  );
}

function Hero() {
  return (
    <section className="scanlines crt-panel border-b-2 border-border">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-16 md:grid-cols-[1.3fr_1fr] md:items-center">
        <div>
          <span className="font-terminal bevel inline-block bg-secondary px-3 py-1 text-lg text-acid">
            Classic Games • friendly
          </span>
          <h1 className="font-display mt-5 text-2xl leading-[1.6] sm:text-3xl">
            <span className="gradient-text">FLIPERAMA</span>
            <br />
            <span className="text-foreground">NO NAVEGADOR</span>
          </h1>
          <p className="font-terminal mt-5 max-w-lg text-2xl leading-tight text-muted-foreground">
            O console está ligado. Escolha um card, aperte start e jogue sem instalar nada.
            <span className="blink-caret text-neon">_</span>
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <a
              href="#jogos"
              className="bevel font-display bg-neon px-5 py-4 text-[11px] text-background hover-lift"
            >
              ▶ START
            </a>
            <a
              href="#emuladores"
              className="bevel font-display bg-secondary px-5 py-4 text-[11px] text-magenta hover-lift"
            >
              EMULADORES
            </a>
          </div>
        </div>

        <div className="panel float-slow scanlines relative aspect-[4/3] overflow-hidden border-neon">
          <div className="crt-panel absolute inset-0" />
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3">
            <span className="font-display text-[10px] text-phosphor">INSERT COIN</span>
            <div className="grid grid-cols-8 gap-1">
              {Array.from({ length: 32 }).map((_, i) => (
                <span
                  key={i}
                  className="block size-3"
                  style={{
                    background:
                      i % 5 === 0
                        ? "var(--magenta)"
                        : i % 3 === 0
                          ? "var(--neon)"
                          : "var(--surface-2)",
                  }}
                />
              ))}
            </div>
            <span className="font-terminal text-xl text-muted-foreground">
              HIGH SCORE 999999
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}

function Marquee() {
  const texto = "★ NOVOS CARTUCHOS TODA SEMANA ★ SEM DOWNLOAD ★ SEM INSTALAÇÃO ★ 100% NOSTALGIA ";
  return (
    <div className="overflow-hidden border-b-2 border-border bg-magenta py-2">
      <div className="marquee-track font-display text-[10px] text-foreground">
        <span className="pr-8">{texto.repeat(3)}</span>
        <span className="pr-8">{texto.repeat(3)}</span>
      </div>
    </div>
  );
}

function SectionTitle({ numero, titulo, cor }: { numero: string; titulo: string; cor: string }) {
  return (
    <div className="flex items-center gap-4">
      <span className={`font-display text-[11px] ${cor}`}>[{numero}]</span>
      <h2 className="font-display text-sm">{titulo}</h2>
      <span className="h-0.5 flex-1 bg-border" />
    </div>
  );
}

function Footer() {
  return (
    <footer id="sobre" className="border-t-2 border-border bg-surface">
      <div className="mx-auto max-w-6xl px-4 py-10">
        <h2 className="font-display text-[11px] text-acid">SOBRE A CASA</h2>
        <p className="font-terminal mt-3 max-w-2xl text-xl text-muted-foreground">
          OldBrother Arcade é um cantinho feito pra quem passou a infância dividindo o controle.
          Coloque os arquivos dos jogos em <code className="text-neon">public/jogos/</code> e eles
          aparecem jogáveis aqui na hora.
        </p>
        <p className="font-terminal mt-6 text-lg text-muted-foreground">
          © {new Date().getFullYear()} OldBrother Arcade — melhor visualizado em 800x600
        </p>
      </div>
    </footer>
  );
}
