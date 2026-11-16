import { supabase } from "@/integrations/supabase/client";
import type { GameEntry } from "./games";

export interface OpcaoEmulador {
  core: string;
  nome: string;
}

export interface Sistema {
  id: string;
  nome: string;
  /** core padrão do emulador; null = jogo web (pasta com index.html) */
  core: string | null;
  /** emuladores disponíveis para esse console (escolhidos na hora de jogar) */
  emuladores?: OpcaoEmulador[];
}

export const sistemas: Sistema[] = [
  { id: "web", nome: "Jogo web (pasta com index.html)", core: null },
  {
    id: "nes",
    nome: "NES / Nintendinho",
    core: "nes",
    emuladores: [
      { core: "nes", nome: "FCEUmm (padrão)" },
      { core: "nestopia", nome: "Nestopia" },
    ],
  },
  {
    id: "snes",
    nome: "Super Nintendo",
    core: "snes",
    emuladores: [
      { core: "snes", nome: "Snes9x (padrão)" },
      { core: "snes9x", nome: "Snes9x alternativo" },
    ],
  },
  {
    id: "megadrive",
    nome: "Mega Drive / Genesis",
    core: "segaMD",
    emuladores: [
      { core: "segaMD", nome: "Genesis Plus GX (padrão)" },
      { core: "picodrive", nome: "PicoDrive" },
    ],
  },
  { id: "gb", nome: "Game Boy / Color", core: "gb", emuladores: [{ core: "gb", nome: "Gambatte (padrão)" }] },
  {
    id: "gba",
    nome: "Game Boy Advance (.gba)",
    core: "gba",
    emuladores: [
      { core: "gba", nome: "mGBA — PC, o mais preciso (padrão)" },
      { core: "vbam", nome: "VBA-M — PC, clássico VisualBoyAdvance" },
      { core: "gpsp", nome: "gpSP — celular, leve e rápido" },
      { core: "vba_next", nome: "VBA Next — celular/PC fraco" },
    ],
  },
  {
    id: "n64",
    nome: "Nintendo 64",
    core: "n64",
    emuladores: [
      { core: "n64", nome: "Mupen64Plus (padrão)" },
      { core: "parallel_n64", nome: "ParaLLEl N64" },
    ],
  },
  {
    id: "nds",
    nome: "Nintendo DS (.nds)",
    core: "melonds",
    emuladores: [
      { core: "melonds", nome: "melonDS (padrão)" },
      { core: "desmume2015", nome: "DeSmuME 2015" },
    ],
  },
  {
    id: "psx",
    nome: "PlayStation 1 (ISO/BIN)",
    core: "psx",
    emuladores: [
      { core: "psx", nome: "PCSX ReARMed (padrão)" },
      { core: "mednafen_psx_hw", nome: "Mednafen PSX HW" },
    ],
  },
  {
    id: "psp",
    nome: "PlayStation Portable (ISO/CSO)",
    core: "psp",
    emuladores: [{ core: "psp", nome: "PPSSPP (padrão)" }],
  },
  {
    id: "arcade",
    nome: "Arcade / MAME",
    core: "arcade",
    emuladores: [
      { core: "arcade", nome: "FBNeo (padrão)" },
      { core: "mame2003", nome: "MAME 2003" },
    ],
  },
  {
    id: "doom",
    nome: "DOOM (.wad)",
    core: "prboom",
    emuladores: [{ core: "prboom", nome: "PrBoom (padrão)" }],
  },
  {
    id: "dos",
    nome: "PC antigo / DOS (.exe)",
    core: "dos",
    emuladores: [{ core: "dos", nome: "DOSBox Pure (padrão)" }],
  },
];

/** Lista de emuladores compatíveis com um core já salvo no cartucho. */
export function opcoesEmulador(core: string): OpcaoEmulador[] {
  const sistema = sistemas.find(
    (s) => s.core === core || s.emuladores?.some((e) => e.core === core),
  );
  return sistema?.emuladores ?? [];
}


function paraEntry(row: {
  slug: string;
  titulo: string;
  descricao: string;
  genero: string;
  ano: string;
  kind: string;
  entry: string;
  cor: number;
}): GameEntry {
  return {
    id: row.slug,
    titulo: row.titulo,
    descricao: row.descricao,
    genero: row.genero,
    ano: row.ano,
    kind: row.kind === "emulador" ? "emulador" : "web",
    entry: row.entry,
    cor: (Math.min(Math.max(row.cor, 1), 5) as GameEntry["cor"]) ?? 1,
  };
}

export async function listarEnviados(): Promise<GameEntry[]> {
  const { data, error } = await supabase
    .from("jogos_enviados")
    .select("slug, titulo, descricao, genero, ano, kind, entry, cor")
    .order("created_at", { ascending: false });
  if (error) throw error;
  return (data ?? []).map(paraEntry);
}

export async function buscarEnviado(slug: string): Promise<GameEntry | null> {
  const { data, error } = await supabase
    .from("jogos_enviados")
    .select("slug, titulo, descricao, genero, ano, kind, entry, cor")
    .eq("slug", slug)
    .maybeSingle();
  if (error) throw error;
  return data ? paraEntry(data) : null;
}

export function gerarSlug(titulo: string) {
  const base = titulo
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 40);
  const sufixo = Math.random().toString(36).slice(2, 7);
  return `${base || "jogo"}-${sufixo}`;
}
