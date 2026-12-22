"use client";

import { useEffect, useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";
import { readConsent, subscribeConsent } from "@/lib/cookie-consent";

// Containerele Google Tag Manager (separate prin virgulă). Se pot înlocui din Vercel cu NEXT_PUBLIC_GTM_IDS.
const GTM_IDS = (process.env.NEXT_PUBLIC_GTM_IDS ?? "GTM-M9TL66F6,GTM-P5LR5ZKG")
  .split(",")
  .map((id) => id.trim())
  .filter((id) => /^GTM-[A-Z0-9]+$/.test(id));

declare global {
  interface Window {
    dataLayer?: unknown[];
  }
}

/**
 * Google Tag Manager (prin el rulează Google Analytics). Se încarcă doar după ce vizitatorul apasă „Accept”
 * în bannerul de cookies, cu Consent Mode v2 (refuzat implicit, acordat la Accept). Nu rulează în administrare.
 */
export function GoogleTagManager() {
  const choice = useSyncExternalStore(subscribeConsent, readConsent, () => null);
  const pathname = usePathname() ?? "";
  const inAdmin = pathname === "/admin" || pathname.startsWith("/admin/");

  useEffect(() => {
    if (!GTM_IDS.length || choice !== "all" || inAdmin) return;
    const layer = (window.dataLayer = window.dataLayer ?? []);
    // GTM cere obiectul `arguments`, nu un array, pentru comenzile gtag.
    function gtag(..._args: unknown[]) {
      // eslint-disable-next-line prefer-rest-params
      layer.push(arguments);
    }
    if (!document.getElementById("gtm-consent")) {
      const marker = document.createElement("meta");
      marker.id = "gtm-consent";
      document.head.appendChild(marker);
      gtag("consent", "default", { ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied", analytics_storage: "denied", wait_for_update: 500 });
      gtag("consent", "update", { ad_storage: "granted", ad_user_data: "granted", ad_personalization: "granted", analytics_storage: "granted" });
      layer.push({ "gtm.start": Date.now(), event: "gtm.js" });
    }
    for (const id of GTM_IDS) {
      if (document.getElementById(`gtm-${id}`)) continue;
      const s = document.createElement("script");
      s.id = `gtm-${id}`;
      s.async = true;
      s.src = `https://www.googletagmanager.com/gtm.js?id=${id}`;
      document.head.appendChild(s);
    }
  }, [choice, inAdmin]);

  return null;
}
