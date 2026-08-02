import { supabase } from "@/integrations/supabase/client";
import type { GameEntry } from "./games";

export interface Sistema {
  id: string;
  nome: string;
  /** core do emulador; null = jogo web (pasta com index.html) */
  core: string | null;
}

export const sistemas: Sistema[] = [
  { id: "web", nome: "Jogo web (pasta com index.html)", core: null },
  { id: "nes", nome: "NES / Nintendinho", core: "nes" },
  { id: "snes", nome: "Super Nintendo", core: "snes" },
  { id: "megadrive", nome: "Mega Drive / Genesis", core: "segaMD" },
  { id: "gb", nome: "Game Boy / Color", core: "gb" },
  { id: "gba", nome: "Game Boy Advance", core: "gba" },
  { id: "n64", nome: "Nintendo 64", core: "n64" },
  { id: "psx", nome: "PlayStation 1 (ISO/BIN)", core: "psx" },
  { id: "arcade", nome: "Arcade / MAME", core: "arcade" },
  { id: "doom", nome: "DOOM (.wad)", core: "prboom" },
];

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
