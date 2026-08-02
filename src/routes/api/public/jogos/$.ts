import { createFileRoute } from "@tanstack/react-router";

const TIPOS: Record<string, string> = {
  html: "text/html; charset=utf-8",
  htm: "text/html; charset=utf-8",
  js: "text/javascript; charset=utf-8",
  mjs: "text/javascript; charset=utf-8",
  css: "text/css; charset=utf-8",
  json: "application/json; charset=utf-8",
  wasm: "application/wasm",
  png: "image/png",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  gif: "image/gif",
  webp: "image/webp",
  svg: "image/svg+xml",
  ico: "image/x-icon",
  mp3: "audio/mpeg",
  ogg: "audio/ogg",
  wav: "audio/wav",
  mp4: "video/mp4",
  ttf: "font/ttf",
  woff: "font/woff",
  woff2: "font/woff2",
};

function contentType(path: string) {
  const ext = path.split(".").pop()?.toLowerCase() ?? "";
  return TIPOS[ext] ?? "application/octet-stream";
}

export const Route = createFileRoute("/api/public/jogos/$")({
  server: {
    handlers: {
      GET: async ({ params }) => {
        const caminho = decodeURIComponent(String(params._splat ?? ""));
        if (!caminho || caminho.includes("..")) {
          return new Response("Caminho inválido", { status: 400 });
        }

        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        const { data, error } = await supabaseAdmin.storage.from("jogos").download(caminho);

        if (error || !data) {
          return new Response("Arquivo não encontrado", { status: 404 });
        }

        return new Response(await data.arrayBuffer(), {
          headers: {
            "content-type": contentType(caminho),
            "cache-control": "public, max-age=3600",
          },
        });
      },
    },
  },
});
