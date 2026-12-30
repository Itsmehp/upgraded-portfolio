import type { MetadataRoute } from "next";
import { projects } from "@/lib/portfolio";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["", "/projects", "/about", "/contact", ...projects.map((p) => `/projects/${p.slug}`)].map((path) => ({
    url: `https://harshil07.in${path}`,
  }));
}
