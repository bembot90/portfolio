const PUBLIC_API = 'https://public.api.bsky.app/xrpc'

export type BlueskyComment = {
  uri: string
  webUrl: string
  author: {
    did: string
    handle: string
    displayName: string
    avatar?: string
  }
  text: string
  createdAt: string
  likeCount: number
  replyCount: number
  replies: BlueskyComment[]
}

export type BlueskyThreadData = {
  uri: string
  webUrl: string
  likeCount: number
  repostCount: number
  replyCount: number
  quoteCount: number
  replies: BlueskyComment[]
}

type RawThreadViewPost = {
  $type?: string
  post?: {
    uri: string
    author: {
      did: string
      handle: string
      displayName?: string
      avatar?: string
    }
    record?: {
      text?: string
      createdAt?: string
    }
    likeCount?: number
    repostCount?: number
    replyCount?: number
    quoteCount?: number
  }
  replies?: RawThreadViewPost[]
}

/**
 * Converts either a web URL (https://bsky.app/profile/{actor}/post/{rkey})
 * or an AT URI (at://{did|handle}/app.bsky.feed.post/{rkey}) into a canonical
 * DID-backed AT URI and web URL.
 */
export async function resolveBlueskyPostUrl(
  input: string,
): Promise<{ atUri: string; webUrl: string } | null> {
  const trimmed = input.trim()
  let actor = ''
  let rkey = ''

  if (trimmed.startsWith('at://')) {
    const match = /^at:\/\/([^/]+)\/app\.bsky\.feed\.post\/([a-zA-Z0-9]+)$/.exec(
      trimmed,
    )
    if (!match) return null
    actor = match[1]
    rkey = match[2]
  } else {
    const match = /bsky\.app\/profile\/([^/]+)\/post\/([a-zA-Z0-9]+)/.exec(
      trimmed,
    )
    if (!match) return null
    actor = match[1]
    rkey = match[2]
  }

  let did = actor
  if (!actor.startsWith('did:')) {
    try {
      const res = await fetch(
        `${PUBLIC_API}/com.atproto.identity.resolveHandle?handle=${encodeURIComponent(actor)}`,
        { next: { revalidate: 3600 } },
      )
      if (!res.ok) return null
      const data = (await res.json()) as { did?: string }
      if (!data.did) return null
      did = data.did
    } catch {
      return null
    }
  }

  return {
    atUri: `at://${did}/app.bsky.feed.post/${rkey}`,
    webUrl: `https://bsky.app/profile/${actor}/post/${rkey}`,
  }
}

function toWebUrl(didOrHandle: string, uri: string): string {
  const rkey = uri.split('/').pop() ?? ''
  return `https://bsky.app/profile/${didOrHandle}/post/${rkey}`
}

function normalizeReplies(
  rawReplies: RawThreadViewPost[] | undefined,
  depth = 0,
): BlueskyComment[] {
  if (!rawReplies || depth > 2) return []

  const results: BlueskyComment[] = []
  for (const item of rawReplies) {
    if (
      item.$type !== 'app.bsky.feed.defs#threadViewPost' ||
      !item.post ||
      !item.post.record?.text
    ) {
      continue
    }

    const p = item.post
    results.push({
      uri: p.uri,
      webUrl: toWebUrl(p.author.handle || p.author.did, p.uri),
      author: {
        did: p.author.did,
        handle: p.author.handle,
        displayName: p.author.displayName || p.author.handle,
        avatar: p.author.avatar,
      },
      text: p.record?.text ?? '',
      createdAt: p.record?.createdAt ?? '',
      likeCount: p.likeCount ?? 0,
      replyCount: p.replyCount ?? 0,
      replies: normalizeReplies(item.replies, depth + 1),
    })
  }

  // Sort highest-liked first, then chronological
  return results.sort(
    (a, b) =>
      b.likeCount - a.likeCount ||
      new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime(),
  )
}

export async function getBlueskyThread(
  bskyPostUrl?: string,
): Promise<BlueskyThreadData | null> {
  if (!bskyPostUrl) return null

  const resolved = await resolveBlueskyPostUrl(bskyPostUrl)
  if (!resolved) return null

  try {
    const res = await fetch(
      `${PUBLIC_API}/app.bsky.feed.getPostThread?uri=${encodeURIComponent(resolved.atUri)}&depth=4`,
      { next: { revalidate: 300 } },
    )
    if (!res.ok) return null

    const data = (await res.json()) as { thread?: RawThreadViewPost }
    const root = data.thread
    if (!root || root.$type !== 'app.bsky.feed.defs#threadViewPost' || !root.post) {
      return null
    }

    return {
      uri: root.post.uri,
      webUrl: resolved.webUrl,
      likeCount: root.post.likeCount ?? 0,
      repostCount: root.post.repostCount ?? 0,
      replyCount: root.post.replyCount ?? 0,
      quoteCount: root.post.quoteCount ?? 0,
      replies: normalizeReplies(root.replies, 0),
    }
  } catch {
    return null
  }
}

export function formatRelativeTime(iso: string): string {
  const ts = new Date(iso).getTime()
  if (Number.isNaN(ts)) return ''
  const diffSec = Math.max(0, Math.floor((Date.now() - ts) / 1000))
  if (diffSec < 60) return 'JUST NOW'
  const mins = Math.floor(diffSec / 60)
  if (mins < 60) return `${mins}M AGO`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return `${hrs}H AGO`
  const days = Math.floor(hrs / 24)
  if (days < 30) return `${days}D AGO`
  return new Date(ts)
    .toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
    .toUpperCase()
}
