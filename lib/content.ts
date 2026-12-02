import fs from 'node:fs'
import path from 'node:path'
import matter from 'gray-matter'
import type { SculptureKind } from '@/components/three/sculptures'

const CONTENT_DIR = path.join(process.cwd(), 'content')
const WORK_DIR = path.join(CONTENT_DIR, 'work')
const BLOG_DIR = path.join(CONTENT_DIR, 'blog')

export type TocHeading = {
  id: string
  text: string
  level: 2 | 3
}

export type WorkMeta = {
  slug: string
  index: string
  title: string
  summary: string
  role: string
  period: string
  year: string
  stack: string
  discipline: string
  liveUrl?: string
  liveLabel?: string
  featured: boolean
  order: number
  sculpture?: SculptureKind
  modelUrl?: string
  coverImage?: string
  cardImage?: string
}

export type WorkEntry = {
  meta: WorkMeta
  content: string
  headings: TocHeading[]
}

export type BlogMeta = {
  slug: string
  title: string
  excerpt: string
  date: string
  displayDate: string
  tags: string[]
  readingTime: string
  bskyPostUrl?: string
  draft?: boolean
}

export type BlogEntry = {
  meta: BlogMeta
  content: string
  headings: TocHeading[]
}

function slugifyHeading(raw: string): string {
  return raw
    .toLowerCase()
    .trim()
    .replace(/[`*_~[\]()]/g, '')
    .replace(/&/g, '')
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
}

export function extractHeadings(markdown: string): TocHeading[] {
  const headings: TocHeading[] = []
  const seen = new Map<string, number>()
  const lines = markdown.split('\n')
  let inCodeFence = false

  for (const line of lines) {
    if (line.trim().startsWith('```')) {
      inCodeFence = !inCodeFence
      continue
    }
    if (inCodeFence) continue
    const match = /^(#{2,3})\s+(.+)$/.exec(line.trim())
    if (!match) continue
    const level = match[1].length as 2 | 3
    const text = match[2].replace(/\s+#*$/, '').trim()
    const baseId = slugifyHeading(text)
    const count = seen.get(baseId) ?? 0
    seen.set(baseId, count + 1)
    const id = count === 0 ? baseId : `${baseId}-${count}`
    headings.push({ id, text, level })
  }

  return headings
}

export function computeReadingTime(markdown: string): string {
  const plain = markdown
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/[#>*_`[\]()]/g, ' ')
  const words = plain.trim().split(/\s+/).filter(Boolean).length
  const mins = Math.max(1, Math.ceil(words / 220))
  return `${mins} MIN READ`
}

function formatMonthYear(isoDate: string): string {
  const parsed = new Date(`${isoDate}T12:00:00Z`)
  if (Number.isNaN(parsed.getTime())) return isoDate.toUpperCase()
  return parsed
    .toLocaleDateString('en-US', {
      month: 'short',
      year: 'numeric',
      timeZone: 'UTC',
    })
    .toUpperCase()
}

function readMdxFiles(dir: string): string[] {
  if (!fs.existsSync(dir)) return []
  return fs
    .readdirSync(dir)
    .filter((f) => f.endsWith('.mdx'))
    .map((f) => f.replace(/\.mdx$/, ''))
}

export function getAllWork(): WorkMeta[] {
  const slugs = readMdxFiles(WORK_DIR)
  const items = slugs.map((slug) => {
    const raw = fs.readFileSync(path.join(WORK_DIR, `${slug}.mdx`), 'utf8')
    const { data } = matter(raw)
    return {
      slug,
      index: String(data.index ?? '00'),
      title: String(data.title ?? slug),
      summary: String(data.summary ?? ''),
      role: String(data.role ?? ''),
      period: String(data.period ?? ''),
      year: String(data.year ?? ''),
      stack: String(data.stack ?? ''),
      discipline: String(data.discipline ?? ''),
      liveUrl: data.liveUrl ? String(data.liveUrl) : undefined,
      liveLabel: data.liveLabel ? String(data.liveLabel) : undefined,
      featured: Boolean(data.featured),
      order: Number(data.order ?? 99),
      sculpture: data.sculpture as SculptureKind | undefined,
      modelUrl: data.modelUrl ? String(data.modelUrl) : undefined,
      coverImage: data.coverImage ? String(data.coverImage) : undefined,
      cardImage: data.cardImage ? String(data.cardImage) : undefined,
    } satisfies WorkMeta
  })

  return items.sort((a, b) => a.order - b.order)
}

export function getFeaturedWork(): WorkMeta[] {
  return getAllWork().filter((w) => w.featured)
}

export function getArchiveWork(): WorkMeta[] {
  return getAllWork().filter((w) => !w.featured)
}

export function getWorkBySlug(slug: string): WorkEntry | null {
  const filePath = path.join(WORK_DIR, `${slug}.mdx`)
  if (!fs.existsSync(filePath)) return null
  const raw = fs.readFileSync(filePath, 'utf8')
  const { data, content } = matter(raw)
  const meta: WorkMeta = {
    slug,
    index: String(data.index ?? '00'),
    title: String(data.title ?? slug),
    summary: String(data.summary ?? ''),
    role: String(data.role ?? ''),
    period: String(data.period ?? ''),
    year: String(data.year ?? ''),
    stack: String(data.stack ?? ''),
    discipline: String(data.discipline ?? ''),
    liveUrl: data.liveUrl ? String(data.liveUrl) : undefined,
    liveLabel: data.liveLabel ? String(data.liveLabel) : undefined,
    featured: Boolean(data.featured),
    order: Number(data.order ?? 99),
    sculpture: data.sculpture as SculptureKind | undefined,
    modelUrl: data.modelUrl ? String(data.modelUrl) : undefined,
    coverImage: data.coverImage ? String(data.coverImage) : undefined,
    cardImage: data.cardImage ? String(data.cardImage) : undefined,
  }
  return {
    meta,
    content,
    headings: extractHeadings(content),
  }
}

export function getAllPosts(): BlogMeta[] {
  const slugs = readMdxFiles(BLOG_DIR)
  const posts = slugs
    .map((slug) => {
      const raw = fs.readFileSync(path.join(BLOG_DIR, `${slug}.mdx`), 'utf8')
      const { data, content } = matter(raw)
      const dateStr = String(data.date ?? '2026-01-01')
      return {
        slug,
        title: String(data.title ?? slug),
        excerpt: String(data.excerpt ?? ''),
        date: dateStr,
        displayDate: formatMonthYear(dateStr),
        tags: Array.isArray(data.tags) ? data.tags.map(String) : [],
        readingTime: data.readingTime
          ? String(data.readingTime)
          : computeReadingTime(content),
        bskyPostUrl: data.bskyPostUrl ? String(data.bskyPostUrl) : undefined,
        draft: Boolean(data.draft),
      } satisfies BlogMeta
    })
    .filter((p) => !p.draft)

  return posts.sort((a, b) => (a.date < b.date ? 1 : -1))
}

export function getPostBySlug(slug: string): BlogEntry | null {
  const filePath = path.join(BLOG_DIR, `${slug}.mdx`)
  if (!fs.existsSync(filePath)) return null
  const raw = fs.readFileSync(filePath, 'utf8')
  const { data, content } = matter(raw)
  const dateStr = String(data.date ?? '2026-01-01')
  const meta: BlogMeta = {
    slug,
    title: String(data.title ?? slug),
    excerpt: String(data.excerpt ?? ''),
    date: dateStr,
    displayDate: formatMonthYear(dateStr),
    tags: Array.isArray(data.tags) ? data.tags.map(String) : [],
    readingTime: data.readingTime
      ? String(data.readingTime)
      : computeReadingTime(content),
    bskyPostUrl: data.bskyPostUrl ? String(data.bskyPostUrl) : undefined,
    draft: Boolean(data.draft),
  }
  if (meta.draft) return null
  return {
    meta,
    content,
    headings: extractHeadings(content),
  }
}
