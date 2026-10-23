import doomWad from "@/assets/doom.wad.asset.json";
import marioKartRom from "@/assets/mario-kart-64.z64.asset.json";

export type GameKind = "web" | "emulador";

export interface GameEntry {
  /** slug usado na URL: /jogar/<id> */
  id: string;
  titulo: string;
  descricao: string;
  ano: string;
  genero: string;
  kind: GameKind;
  /**
   * Caminho do arquivo jogável dentro de /public.
   * Ex.: coloque o jogo em public/jogos/snake/index.html
   * e use entry: "/jogos/snake/index.html"
   * Deixe null enquanto o arquivo ainda não foi enviado.
   */
  entry: string | null;
  /** paleta do card: 1..5 */
  cor: 1 | 2 | 3 | 4 | 5;
}

/**
 * REGISTRO DE JOGOS
 * ------------------------------------------------------------------
 * 1. Copie os arquivos do jogo para  public/jogos/<id>/
 * 2. Aponte `entry` para o arquivo html principal.
 * 3. Pronto: o card fica jogável em /jogar/<id>.
 *
 * Para emuladores (adicionar depois), use kind: "emulador" e coloque
 * o build do emulador em public/emuladores/<id>/index.html
 */
export const games: GameEntry[] = [
  {
    id: "mario-kart-64",
    titulo: "Mario Kart 64",
    descricao: "Corridas de kart com Mario e sua turma nas pistas clássicas do Nintendo 64.",
    ano: "1997",
    genero: "Corrida",
    kind: "emulador",
    entry: `/emuladores/rom/index.html?core=n64&rom=${encodeURIComponent(marioKartRom.url)}&nome=Mario%20Kart%2064&controles=pc`,
    cor: 2,
  },
  {
    id: "doom-1",
    titulo: "DOOM",
    descricao: "O clássico de 1993: escopeta, demônios e corredores labirínticos. Roda direto no navegador.",
    ano: "1993",
    genero: "FPS",
    kind: "web",
    entry: `/emuladores/doom/index.html?rom=${encodeURIComponent(doomWad.url)}&nome=DOOM`,
    cor: 5,
  },
  {
    id: "snake-attack",
    titulo: "Snake Attack",
    descricao: "A cobrinha clássica que comia o recreio inteiro.",
    ano: "1997",
    genero: "Arcade",
    kind: "web",
    entry: null,
    cor: 1,
  },
  {
    id: "pixel-racer",
    titulo: "Pixel Racer",
    descricao: "Corrida top-down com trilha em MIDI e nitro infinito.",
    ano: "1999",
    genero: "Corrida",
    kind: "web",
    entry: null,
    cor: 2,
  },
  {
    id: "space-blaster",
    titulo: "Space Blaster",
    descricao: "Naves, asteroides e um chefão que não morre nunca.",
    ano: "1998",
    genero: "Shoot'em up",
    kind: "web",
    entry: null,
    cor: 3,
  },
  {
    id: "bloco-quest",
    titulo: "Bloco Quest",
    descricao: "Encaixe as peças antes que a tela lote.",
    ano: "1996",
    genero: "Puzzle",
    kind: "web",
    entry: null,
    cor: 4,
  },
  {
    id: "kung-fu-street",
    titulo: "Kung Fu Street",
    descricao: "Luta 2D de fliperama, com combos secretos.",
    ano: "2001",
    genero: "Luta",
    kind: "web",
    entry: null,
    cor: 5,
  },
  {
    id: "castelo-sombrio",
    titulo: "Castelo Sombrio",
    descricao: "Plataforma com chicote, morcegos e sal grosso.",
    ano: "2000",
    genero: "Plataforma",
    kind: "web",
    entry: null,
    cor: 1,
  },
];

export const emuladores: GameEntry[] = [
  {
    id: "nes",
    titulo: "NES",
    descricao: "Slot reservado para o emulador de Nintendinho.",
    ano: "1985",
    genero: "8-bit",
    kind: "emulador",
    entry: null,
    cor: 3,
  },
  {
    id: "snes",
    titulo: "SNES",
    descricao: "Slot reservado para o emulador de Super Nintendo.",
    ano: "1990",
    genero: "16-bit",
    kind: "emulador",
    entry: null,
    cor: 2,
  },
  {
    id: "mega-drive",
    titulo: "Mega Drive",
    descricao: "Slot reservado para o emulador do Mega.",
    ano: "1988",
    genero: "16-bit",
    kind: "emulador",
    entry: null,
    cor: 5,
  },
  {
    id: "game-boy",
    titulo: "Game Boy",
    descricao: "Slot reservado para o emulador portátil monocromático.",
    ano: "1989",
    genero: "Portátil",
    kind: "emulador",
    entry: null,
    cor: 4,
  },
  {
    id: "ps1",
    titulo: "PlayStation",
    descricao: "Slot reservado para o emulador de PS1.",
    ano: "1994",
    genero: "32-bit",
    kind: "emulador",
    entry: null,
    cor: 1,
  },
  {
    id: "arcade",
    titulo: "Arcade / MAME",
    descricao: "Slot reservado para as ROMs de fliperama.",
    ano: "1980",
    genero: "Fliperama",
    kind: "emulador",
    entry: null,
    cor: 3,
  },
];

export const todos = [...games, ...emuladores];

export function findGame(id: string) {
  return todos.find((g) => g.id === id);
}
