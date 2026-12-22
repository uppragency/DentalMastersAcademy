import type { Metadata, Viewport } from "next";
import "./globals.css";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { CookieBanner } from "@/components/cookie-banner";
import { GoogleTagManager } from "@/components/google-tag-manager";
import { LocaleProvider } from "@/lib/i18n/client";
import { headers } from "next/headers";
import { getLocale } from "@/lib/i18n/server";
import { localePath } from "@/lib/i18n/config";
import { organization } from "@/lib/structured-data";
import { en } from "@/i18n/en";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.dentalmasters.ro";

// Pagini fără valoare în căutare: zona de cont, autentificare, mulțumiri, linkuri scurte.
const noIndexAreas = ["/cont", "/autentificare", "/inregistrare", "/multumim", "/auth", "/dezabonare", "/r", "/admin"];

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const raw = (await headers()).get("x-pathname") ?? "/";
  const path = raw.length > 1 && raw.endsWith("/") ? raw.slice(0, -1) : raw;
  const noIndex = noIndexAreas.some((a) => path === a || path.startsWith(`${a}/`));
  const description = locale === "en" ? "Advanced training courses for dentists. Online registration and payment." : "Cursuri de înaltă specializare pentru medicii stomatologi. Înscriere și plată online.";
  const canonical = localePath(path, locale);
  return {
    metadataBase: new URL(siteUrl),
    title: { default: "Dental Masters Academy", template: "%s | Dental Masters Academy" },
    description,
    applicationName: "Dental Masters Academy",
    authors: [{ name: "Dental Masters Academy", url: siteUrl }],
    publisher: "Dental Masters Academy",
    formatDetection: { telephone: false, email: false, address: false },
    ...(noIndex
      ? { robots: { index: false, follow: false } }
      : {
          robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large" as const, "max-snippet": -1, "max-video-preview": -1 } },
          alternates: { canonical, languages: { ro: path, en: localePath(path, "en"), "x-default": path } },
        }),
    openGraph: {
      type: "website",
      url: canonical,
      locale: locale === "en" ? "en_GB" : "ro_RO",
      alternateLocale: locale === "en" ? ["ro_RO"] : ["en_GB"],
      siteName: "Dental Masters Academy",
    },
    twitter: { card: "summary_large_image" },
  };
}

export const viewport: Viewport = { themeColor: "#fbfaf7" };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const locale = await getLocale();
  const isHome = ((await headers()).get("x-pathname") ?? "/") === "/";
  const siteLd = isHome
    ? [
        { "@context": "https://schema.org", ...organization, "@id": `${siteUrl}/#organization`, legalName: "DUMITRU & MUSETESCU ACADEMY SRL", logo: `${siteUrl}/icon.png`, image: `${siteUrl}/opengraph-image` },
        { "@context": "https://schema.org", "@type": "WebSite", "@id": `${siteUrl}/#website`, url: siteUrl, name: "Dental Masters Academy", inLanguage: ["ro", "en"], publisher: { "@id": `${siteUrl}/#organization` } },
      ]
    : null;
  return (
    <html lang={locale} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: `try{var t=localStorage.getItem("dma-theme");if(t==="dark")document.documentElement.dataset.theme="dark"}catch(e){}` }} />
      </head>
      <body className="min-h-dvh">
        {siteLd ? <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(siteLd).replace(/</g, "\\u003c") }} /> : null}
        <LocaleProvider locale={locale} dict={locale === "en" ? en : {}}>
          <SiteHeader />
          <main>{children}</main>
          <SiteFooter />
          <CookieBanner />
          <GoogleTagManager />
        </LocaleProvider>
      </body>
    </html>
  );
}
