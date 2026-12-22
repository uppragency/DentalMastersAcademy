import type { MetadataRoute } from "next";

// Zone fără valoare în căutare sau private. Fiecare există și sub /en.
const privatePaths = ["/admin", "/cont", "/api", "/auth", "/autentificare", "/inregistrare", "/multumim", "/dezabonare", "/r/"];

export default function robots(): MetadataRoute.Robots {
  const base = process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.dentalmasters.ro";
  const disallow = privatePaths.flatMap((p) => [p, `/en${p}`]);
  return { rules: { userAgent: "*", allow: "/", disallow }, sitemap: `${base}/sitemap.xml`, host: base };
}
