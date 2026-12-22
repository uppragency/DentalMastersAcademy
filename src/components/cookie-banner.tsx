"use client";

import { useT } from "@/lib/i18n/client";
import Link from "@/components/locale-link";
import { useSyncExternalStore } from "react";
import { readConsent, saveConsent, subscribeConsent } from "@/lib/cookie-consent";

export function CookieBanner() {
  const tr = useT();
  const choice = useSyncExternalStore(subscribeConsent, readConsent, () => "x");
  if (choice) return null;
  return (
    <div role="dialog" aria-label={tr("Cookies")} className="fixed inset-x-4 bottom-4 z-[60] mx-auto max-w-xl rounded-3xl border border-line bg-card p-5 shadow-2xl sm:left-auto sm:right-6 sm:bottom-6 sm:mx-0">
      <p className="text-sm leading-relaxed text-muted">
        {tr("Folosim cookie-uri necesare pentru autentificare și plăți, plus preferințe de afișare. Dacă accepți, folosim și Google Tag Manager și Google Analytics pentru statistici de utilizare. Detalii în")}{" "}
        <Link href="/cookies" className="font-medium text-foreground underline underline-offset-4">{tr("Politica de cookies")}</Link>.
      </p>
      <div className="mt-4 flex flex-wrap gap-3">
        <button type="button" onClick={() => saveConsent("all")} className="min-h-11 flex-1 rounded-full bg-ink px-6 text-sm font-medium text-white transition-colors hover:bg-black">{tr("Accept")}</button>
        <button type="button" onClick={() => saveConsent("necessary")} className="min-h-11 flex-1 rounded-full border border-line px-6 text-sm font-medium transition-colors hover:bg-gold-soft">{tr("Doar necesare")}</button>
      </div>
    </div>
  );
}
