import {
  BlueskyComment,
  BlueskyThreadData,
  formatRelativeTime,
  getBlueskyThread,
} from '@/lib/bluesky'
import { HeartIcon } from '@/components/icons/heart-icon'

function ReplyCard({
  reply,
  depth = 0,
}: {
  reply: BlueskyComment
  depth?: number
}) {
  return (
    <div
      className={
        depth === 0
          ? 'border border-hairline bg-surface p-5'
          : 'mt-3 border-l border-hairline pl-4 pt-2'
      }
    >
      <div className="flex items-center justify-between gap-3">
        <a
          href={reply.webUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="text-mono-meta text-ink transition-opacity hover:opacity-75"
        >
          @{reply.author.handle}
          {reply.createdAt ? (
            <span className="text-ink-muted">
              {' '}
              · {formatRelativeTime(reply.createdAt)}
            </span>
          ) : null}
        </a>

        <span className="flex items-center gap-1.5 text-mono-meta text-ink-muted">
          <HeartIcon size={12} />
          <span>{reply.likeCount}</span>
        </span>
      </div>

      <p className="mt-2 whitespace-pre-line text-[15px] leading-6 text-ink-secondary">
        {reply.text}
      </p>

      {reply.replies.length > 0 && depth < 2 && (
        <div className="mt-3 space-y-2">
          {reply.replies.map((child) => (
            <ReplyCard key={child.uri} reply={child} depth={depth + 1} />
          ))}
        </div>
      )}
    </div>
  )
}

export async function BlueskyDiscussion({
  bskyPostUrl,
}: {
  bskyPostUrl?: string
}) {
  const thread: BlueskyThreadData | null = await getBlueskyThread(bskyPostUrl)

  const replyHref =
    thread?.webUrl ??
    bskyPostUrl ??
    'https://bsky.app/profile/bembot.bsky.social'

  return (
    <section
      id="bluesky-discussion"
      className="mt-12 border-t border-hairline pt-10"
    >
      <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <div className="flex flex-col gap-1">
          <h2 className="text-display-card text-ink">DISCUSSION ON BLUESKY</h2>
          <p className="text-mono-label text-ink-muted">
            {thread ? (
              <>
                {thread.replyCount} REPLIES · {thread.likeCount} LIKES ·{' '}
                {thread.repostCount} REPOSTS · POWERED BY AT PROTOCOL
              </>
            ) : (
              <>POWERED BY AT PROTOCOL · ZERO-DATABASE COMMENTS</>
            )}
          </p>
        </div>

        <a
          href={replyHref}
          target="_blank"
          rel="noopener noreferrer"
          className="border border-hairline bg-canvas px-4 py-2.5 text-mono-meta text-ink transition-colors hover:border-hairline-strong hover:bg-surface"
        >
          Reply on Bluesky ↗
        </a>
      </div>

      <div className="mt-6 space-y-3">
        {thread && thread.replies.length > 0 ? (
          thread.replies.map((reply) => (
            <ReplyCard key={reply.uri} reply={reply} />
          ))
        ) : (
          <div className="border border-hairline bg-surface p-5 text-[14px] leading-6 text-ink-secondary">
            {bskyPostUrl ? (
              <>
                No replies on Bluesky yet.{' '}
                <a
                  href={replyHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-ink underline underline-offset-4"
                >
                  Start the conversation on Bluesky ↗
                </a>
              </>
            ) : (
              <>
                Share or reply to this essay with{' '}
                <a
                  href="https://bsky.app/profile/bembot.bsky.social"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-ink underline underline-offset-4"
                >
                  @bembot.bsky.social on Bluesky ↗
                </a>
                —once a post URL is linked in frontmatter, live likes, reposts,
                and replies appear here automatically.
              </>
            )}
          </div>
        )}
      </div>
    </section>
  )
}

export async function BlueskyRailWidget({
  bskyPostUrl,
}: {
  bskyPostUrl?: string
}) {
  const thread = await getBlueskyThread(bskyPostUrl)
  const href =
    thread?.webUrl ??
    bskyPostUrl ??
    'https://bsky.app/profile/bembot.bsky.social'

  return (
    <div className="flex flex-col gap-2.5 border border-hairline bg-surface p-4">
      <span className="text-mono-label text-ink-muted">LIKE THIS POST</span>
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className="flex items-center justify-between border border-hairline bg-canvas px-3.5 py-2.5 transition-colors hover:border-hairline-strong"
      >
        <span className="flex items-center gap-2 text-mono-label text-ink">
          <HeartIcon size={13} />
          <span>LIKE</span>
        </span>
        <span className="text-mono-meta text-ink-secondary">
          {thread ? thread.likeCount : '↗'}
        </span>
      </a>
      {thread && (
        <span className="text-mono-meta text-ink-muted">
          {thread.replyCount} replies · {thread.repostCount} reposts
        </span>
      )}
    </div>
  )
}
