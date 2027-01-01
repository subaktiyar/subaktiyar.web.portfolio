import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/format";
import { getProjects, getPublishedPosts } from "@/lib/queries";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [posts, projects] = await Promise.all([getPublishedPosts(), getProjects()]);
  return [
    ...["", "/about", "/blog", "/work", "/resume"],
    ...posts.map((p) => `/blog/${p.slug}`),
    ...projects.map((p) => `/work/${p.slug}`),
  ].map((path) => ({ url: siteUrl + path }));
}
