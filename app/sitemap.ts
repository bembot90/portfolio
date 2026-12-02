import type { MetadataRoute } from 'next'
import { getAllPosts, getAllWork } from '@/lib/content'
import { WEBSITE_URL } from '@/lib/constants'

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date()

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: WEBSITE_URL, lastModified: now, priority: 1 },
    { url: `${WEBSITE_URL}/work`, lastModified: now, priority: 0.9 },
    { url: `${WEBSITE_URL}/blog`, lastModified: now, priority: 0.9 },
    { url: `${WEBSITE_URL}/tools`, lastModified: now, priority: 0.7 },
  ]

  const workRoutes: MetadataRoute.Sitemap = getAllWork().map((w) => ({
    url: `${WEBSITE_URL}/work/${w.slug}`,
    lastModified: now,
    priority: w.featured ? 0.85 : 0.7,
  }))

  const blogRoutes: MetadataRoute.Sitemap = getAllPosts().map((p) => ({
    url: `${WEBSITE_URL}/blog/${p.slug}`,
    lastModified: new Date(`${p.date}T12:00:00Z`),
    priority: 0.8,
  }))

  return [...staticRoutes, ...workRoutes, ...blogRoutes]
}
