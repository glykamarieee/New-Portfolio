import type { MetadataRoute } from "next";
import { site, SITE_URL } from "@/lib/content";

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();
  const portrait = `${SITE_URL}${site.profile.portrait}`;
  return [
    { url: `${SITE_URL}/`, lastModified, images: [portrait] },
    { url: `${SITE_URL}/simple`, lastModified, images: [portrait, ...site.projects.flatMap((p) => p.images.slice(0, 2).map((i) => `${SITE_URL}${i.src}`))] },
  ];
}
