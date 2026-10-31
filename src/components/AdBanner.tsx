import { useEffect } from "react";
import { ADSENSE_CLIENT, anunciosAtivos } from "@/data/ads";

declare global {
  interface Window {
    adsbygoogle?: unknown[];
  }
}

type AdBannerProps = {
  slot: string;
  className?: string;
  /** Texto exibido no espaço reservado enquanto o AdSense não está configurado. */
  rotulo?: string;
};

function garantirScriptAdSense() {
  if (document.querySelector('script[src*="adsbygoogle.js"]')) return;
  const script = document.createElement("script");
  script.async = true;
  script.dataset["adsense"] = "1";
  script.crossOrigin = "anonymous";
  script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT}`;
  document.head.appendChild(script);
}

export function AdBanner({ slot, className = "", rotulo = "PUBLICIDADE" }: AdBannerProps) {
  const pronto = anunciosAtivos && slot.length > 0;

  useEffect(() => {
    if (!pronto) return;
    garantirScriptAdSense();
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch {
      // AdSense ainda carregando; o bloco aparece na próxima renderização.
    }
  }, [pronto]);

  if (!pronto) {
    return (
      <div
        className={`panel flex flex-col items-center justify-center gap-2 border-dashed p-4 text-center ${className}`}
      >
        <span className="font-display text-[9px] text-muted-foreground">{rotulo}</span>
        <span className="font-terminal text-lg text-muted-foreground">
          espaço reservado para anúncio
        </span>
      </div>
    );
  }

  return (
    <div className={className}>
      <span className="font-display mb-1 block text-center text-[8px] text-muted-foreground">
        {rotulo}
      </span>
      <ins
        className="adsbygoogle"
        style={{ display: "block" }}
        data-ad-client={ADSENSE_CLIENT}
        data-ad-slot={slot}
        data-ad-format="auto"
        data-full-width-responsive="true"
      />
    </div>
  );
}
