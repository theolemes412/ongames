import doomWad from "@/assets/doom.wad.asset.json";
import asteroidsRom from "@/assets/asteroids.a26.asset.json";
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
    id: "asteroids",
    titulo: "Asteroids",
    descricao: "Pilote a navinha e destrua asteroides no clássico do Atari 2600.",
    ano: "1981",
    genero: "Arcade",
    kind: "emulador",
    entry: `/emuladores/rom/index.html?core=atari2600&rom=${encodeURIComponent(asteroidsRom.url)}&nome=Asteroids`,
    cor: 3,
  },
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
];

/**
 * SLOTS DE EMULADORES
 * Ficam vazios enquanto nenhum arquivo de emulador foi enviado.
 * Para ativar um, coloque o build em public/emuladores/<id>/index.html
 * e preencha o campo `entry`.
 */
export const emuladores: GameEntry[] = [];

export const todos = [...games, ...emuladores];

export function findGame(id: string) {
  return todos.find((g) => g.id === id);
}
