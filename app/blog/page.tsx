import type { Metadata } from 'next'
import { getAllPosts } from '@/lib/content'
import { getBlueskyThread } from '@/lib/bluesky'
import {
  BlogIndexClient,
  type BlogPostWithStats,
} from '@/components/blog/blog-index-client'

export const metadata: Metadata = {
  title: 'Writing',
  description:
    'Essays and interactive notes on UX design engineering, Three.js, subtle web audio, and full-stack software craft.',
}

export default async function BlogPage() {
  const posts = getAllPosts()
  const threads = await Promise.all(
    posts.map((p) => getBlueskyThread(p.bskyPostUrl)),
  )

  const enriched: BlogPostWithStats[] = posts.map((post, idx) => ({
    ...post,
    bskyReplies: threads[idx]?.replyCount ?? null,
    bskyLikes: threads[idx]?.likeCount ?? null,
  }))

  return (
    <div className="w-full">
      <BlogIndexClient posts={enriched} />
    </div>
  )
}
