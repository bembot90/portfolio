import {
  BOOKMARKS,
  TOOL_CATEGORIES,
  type ToolCategory,
} from '@/lib/constants'

const RAINDROP_API_BASE = 'https://api.raindrop.io/rest/v1'
const REVALIDATE_SECONDS = 300 // 5-minute ISR cache

export const DEFAULT_TOOLS_TAG = 'portfolio-tool'
export const DEFAULT_BOOKMARKS_TAG = 'portfolio-bookmark'

export type RaindropRawItem = {
  _id: number
  title: string
  link: string
  domain?: string
  excerpt?: string
  note?: string
  tags?: string[]
  collection?: { $id?: number }
  collectionId?: number
  created?: string
  lastUpdate?: string
}

type RaindropCollection = {
  _id: number
  title: string
}

export type BookmarkItem = {
  id: string
  name: string
  note: string
  domain: string
  href: string
  tags: string[]
  category: string
}

export type ToolsData = {
  categories: ToolCategory[]
  bookmarks: BookmarkItem[]
  updatedLabel: string
  source: 'raindrop' | 'fallback'
}

const TOOL_CATEGORY_ORDER = [
  'design',
  'engineering',
  'desktop & utilities',
]

function getHostname(url: string, fallbackDomain?: string): string {
  if (fallbackDomain) return fallbackDomain.replace(/^www\./, '')
  try {
    return new URL(url).hostname.replace(/^www\./, '')
  } catch {
    return ''
  }
}

function formatUpdatedDate(isoDates: Array<string | undefined>): string {
  let latest = 0
  for (const d of isoDates) {
    if (!d) continue
    const ts = Date.parse(d)
    if (!Number.isNaN(ts) && ts > latest) latest = ts
  }
  if (!latest) return 'UPDATED DEC 2026'
  const formatted = new Date(latest)
    .toLocaleDateString('en-US', {
      month: 'short',
      year: 'numeric',
      timeZone: 'UTC',
    })
    .toUpperCase()
  return `UPDATED ${formatted}`
}

function formatTagSearch(tag: string): string {
  return /\s/.test(tag) ? `#"${tag}"` : `#${tag}`
}

async function fetchAllCollectionsMap(
  token: string,
): Promise<Map<number, string>> {
  const map = new Map<number, string>()
  try {
    const [rootRes, childRes] = await Promise.all([
      fetch(`${RAINDROP_API_BASE}/collections`, {
        headers: { Authorization: `Bearer ${token}` },
        next: { revalidate: REVALIDATE_SECONDS },
      }),
      fetch(`${RAINDROP_API_BASE}/collections/childrens`, {
        headers: { Authorization: `Bearer ${token}` },
        next: { revalidate: REVALIDATE_SECONDS },
      }),
    ])
    for (const res of [rootRes, childRes]) {
      if (!res.ok) continue
      const data = (await res.json()) as {
        result?: boolean
        items?: RaindropCollection[]
      }
      for (const c of data.items ?? []) {
        if (c._id && c.title) map.set(c._id, c.title.trim())
      }
    }
  } catch {
    // Non-fatal; items fall back to tags
  }
  return map
}

async function fetchRaindropsByTag(
  token: string,
  tag: string,
  sort: 'sort' | '-created' = '-created',
): Promise<RaindropRawItem[] | null> {
  const allItems: RaindropRawItem[] = []
  const maxPages = 3 // Up to 150 items per tag
  const search = formatTagSearch(tag)

  try {
    for (let page = 0; page < maxPages; page++) {
      const url = `${RAINDROP_API_BASE}/raindrops/0?search=${encodeURIComponent(search)}&perpage=50&page=${page}&sort=${encodeURIComponent(sort)}`
      const res = await fetch(url, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
        next: { revalidate: REVALIDATE_SECONDS },
      })

      if (!res.ok) {
        console.error(
          `[raindrop] Failed to fetch tag "${tag}": ${res.status} ${res.statusText}`,
        )
        return null
      }

      const data = (await res.json()) as {
        result?: boolean
        items?: RaindropRawItem[]
      }

      if (!data.result || !Array.isArray(data.items)) {
        return null
      }

      allItems.push(...data.items)
      if (data.items.length < 50) break
    }

    return allItems
  } catch (err) {
    console.error(`[raindrop] Network error fetching tag "${tag}":`, err)
    return null
  }
}

function stripControlTags(tags: string[], controlTags: Set<string>): string[] {
  return tags
    .map((t) => t.trim())
    .filter((t) => t.length > 0 && !controlTags.has(t.toLowerCase()))
}

function getCollectionName(
  item: RaindropRawItem,
  collectionsMap: Map<number, string>,
): string | null {
  const cid = item.collection?.$id ?? item.collectionId
  if (!cid) return null
  const name = collectionsMap.get(cid)
  if (!name || name.toLowerCase() === 'links') return null
  return name
}

const compareByName = (a: { name: string }, b: { name: string }) =>
  a.name.localeCompare(b.name, undefined, {
    sensitivity: 'base',
    ignorePunctuation: true,
  })

function groupTools(
  items: RaindropRawItem[],
  controlTags: Set<string>,
  collectionsMap: Map<number, string>,
): ToolCategory[] {
  const map = new Map<string, ToolCategory>()

  for (const item of items) {
    const visibleTags = stripControlTags(item.tags ?? [], controlTags)
    const rawCategory =
      visibleTags[0] || getCollectionName(item, collectionsMap) || 'Other'
    const key = rawCategory.toLowerCase()

    if (!map.has(key)) {
      map.set(key, {
        title: rawCategory,
        items: [],
      })
    }

    const description = item.note?.trim() || item.excerpt?.trim() || ''
    map.get(key)!.items.push({
      name: item.title.trim(),
      description,
      href: item.link || undefined,
    })
  }

  for (const category of map.values()) {
    category.items.sort(compareByName)
  }

  return Array.from(map.values()).sort((a, b) => {
    const ai = TOOL_CATEGORY_ORDER.indexOf(a.title.toLowerCase())
    const bi = TOOL_CATEGORY_ORDER.indexOf(b.title.toLowerCase())
    if (ai !== -1 && bi !== -1) return ai - bi
    if (ai !== -1) return -1
    if (bi !== -1) return 1
    return a.title.localeCompare(b.title)
  })
}

function mapBookmarks(
  items: RaindropRawItem[],
  controlTags: Set<string>,
  collectionsMap: Map<number, string>,
): BookmarkItem[] {
  return items
    .map((item) => {
      const visibleTags = stripControlTags(item.tags ?? [], controlTags)
      const folderFallback = getCollectionName(item, collectionsMap)
      const tags =
        visibleTags.length > 0
          ? visibleTags
          : folderFallback
            ? [folderFallback]
            : []

      return {
        id: String(item._id),
        name: item.title.trim(),
        note: item.note?.trim() || item.excerpt?.trim() || '',
        domain: getHostname(item.link, item.domain),
        href: item.link,
        tags,
        category: tags[0] ?? 'General',
      }
    })
    .sort(compareByName)
}

function getFallbackBookmarks(): BookmarkItem[] {
  return BOOKMARKS.map((b, idx) => ({
    id: `static-${idx}`,
    name: b.name,
    note: b.note,
    domain: b.domain,
    href: b.href,
    tags: [b.category],
    category: b.category,
  })).sort(compareByName)
}

export async function getToolsPageData(): Promise<ToolsData> {
  const token = process.env.RAINDROP_TOKEN?.trim()
  const toolsTag = process.env.RAINDROP_TOOLS_TAG?.trim() || DEFAULT_TOOLS_TAG
  const bookmarksTag =
    process.env.RAINDROP_BOOKMARKS_TAG?.trim() || DEFAULT_BOOKMARKS_TAG

  if (!token) {
    return {
      categories: TOOL_CATEGORIES,
      bookmarks: getFallbackBookmarks(),
      updatedLabel: 'UPDATED DEC 2026',
      source: 'fallback',
    }
  }

  const controlTags = new Set([
    toolsTag.toLowerCase(),
    bookmarksTag.toLowerCase(),
  ])

  const [collectionsMap, rawTools, rawBookmarks] = await Promise.all([
    fetchAllCollectionsMap(token),
    fetchRaindropsByTag(token, toolsTag, 'sort'),
    fetchRaindropsByTag(token, bookmarksTag, '-created'),
  ])

  const hasLiveTools = rawTools !== null
  const hasLiveBookmarks = rawBookmarks !== null

  const timestamps: Array<string | undefined> = [
    ...(rawTools ?? []).map((i) => i.lastUpdate ?? i.created),
    ...(rawBookmarks ?? []).map((i) => i.lastUpdate ?? i.created),
  ]

  return {
    categories: hasLiveTools
      ? groupTools(rawTools, controlTags, collectionsMap)
      : TOOL_CATEGORIES,
    bookmarks: hasLiveBookmarks
      ? mapBookmarks(rawBookmarks, controlTags, collectionsMap)
      : getFallbackBookmarks(),
    updatedLabel:
      timestamps.length > 0 ? formatUpdatedDate(timestamps) : 'UPDATED DEC 2026',
    source: hasLiveTools || hasLiveBookmarks ? 'raindrop' : 'fallback',
  }
}
