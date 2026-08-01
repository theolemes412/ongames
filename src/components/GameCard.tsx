import type { GameEntry } from "@/data/games";
import { Link } from "@tanstack/react-router";

type Paleta = { border: string; chip: string; glow: string };

const paletas: Record<number, Paleta> = {
  1: { border: "border-neon", chip: "bg-neon text-background", glow: "text-neon" },
  2: { border: "border-magenta", chip: "bg-magenta text-foreground", glow: "text-magenta" },
  3: { border: "border-acid", chip: "bg-acid text-background", glow: "text-acid" },
  4: { border: "border-phosphor", chip: "bg-phosphor text-background", glow: "text-phosphor" },
  5: {
    border: "border-orange-crt",
    chip: "bg-orange-crt text-background",
    glow: "text-orange-crt",
  },
};

function paleta(cor: number): Paleta {
  return paletas[cor] ?? (paletas[1] as Paleta);
}

function Thumb({ game }: { game: GameEntry }) {
  const p = paleta(game.cor);
  return (
    <div className="scanlines crt-panel relative flex h-36 items-center justify-center overflow-hidden border-b-2 border-border">
      <span className={`font-display text-2xl ${p.glow}`}>
        {game.titulo
          .split(" ")
          .map((w) => w[0])
          .join("")
          .slice(0, 3)}
      </span>
      <span className="font-terminal absolute bottom-1 left-2 text-sm text-muted-foreground">
        {game.kind === "emulador" ? "SYSTEM" : "ROM"} // {game.ano}
      </span>
    </div>
  );
}

export function GameCard({ game }: { game: GameEntry }) {
  const p = paleta(game.cor);
  const disponivel = Boolean(game.entry);

  return (
    <article className={`panel hover-lift ${p.border} flex flex-col`}>
      <Thumb game={game} />
      <div className="flex flex-1 flex-col gap-3 p-4">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-display text-[11px] leading-relaxed">{game.titulo}</h3>
          <span className={`font-terminal shrink-0 px-2 text-sm ${p.chip}`}>{game.genero}</span>
        </div>
        <p className="font-terminal text-lg leading-tight text-muted-foreground">
          {game.descricao}
        </p>
        <Link
          to="/jogar/$gameId"
          params={{ gameId: game.id }}
          className={`bevel font-display mt-auto block bg-secondary px-3 py-3 text-center text-[10px] transition-colors hover:bg-surface-2 ${
            disponivel ? p.glow : "text-muted-foreground"
          }`}
        >
          {disponivel ? "▶ JOGAR" : "⏏ SLOT VAZIO"}
        </Link>
      </div>
    </article>
  );
}
