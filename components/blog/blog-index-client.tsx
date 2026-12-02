"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { Search } from "lucide-react";
import type { BlogMeta } from "@/lib/content";
import { HeartIcon } from "@/components/icons/heart-icon";

export type BlogPostWithStats = BlogMeta & {
  bskyReplies: number | null;
  bskyLikes: number | null;
};

export function BlogIndexClient({ posts }: { posts: BlogPostWithStats[] }) {
  const [query, setQuery] = useState("");
  const [activeTag, setActiveTag] = useState<string>("ALL");
  const inputRef = useRef<HTMLInputElement>(null);

  const isEmpty = posts.length === 0;

  useEffect(() => {
    if (isEmpty) return;
    const onKey = (e: KeyboardEvent) => {
      if (
        e.key === "/" &&
        document.activeElement?.tagName !== "INPUT" &&
        document.activeElement?.tagName !== "TEXTAREA"
      ) {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isEmpty]);

  const allTags = useMemo(() => {
    const set = new Set<string>();
    for (const p of posts) {
      for (const t of p.tags) set.add(t);
    }
    return ["ALL", ...Array.from(set)];
  }, [posts]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return posts.filter((p) => {
      const matchesTag = activeTag === "ALL" || p.tags.includes(activeTag);
      const matchesQuery =
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.excerpt.toLowerCase().includes(q) ||
        p.tags.some((t) => t.toLowerCase().includes(q));
      return matchesTag && matchesQuery;
    });
  }, [posts, query, activeTag]);

  return (
    <>
      {/* Header + Search & Tag Filters */}
      <section>
        <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-8 px-6 pb-14 pt-18 sm:px-12 lg:px-32">
          <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-end">
            <div className="flex flex-col gap-3">
              <h1 className="text-display-hero text-ink">WRITING</h1>
              <p className="max-w-[700px] text-[18px] leading-7 text-ink-secondary">
                My thoughts on design, engineering, and building software.
              </p>
            </div>

            <a
              href="/rss.xml"
              className="shrink-0 border border-hairline bg-canvas px-4 py-2.5 text-mono-meta text-ink transition-colors hover:border-hairline-strong hover:bg-surface"
            >
              Subscribe via RSS ↗
            </a>
          </div>

          {!isEmpty && (
            <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
              {/* Search Input */}
              <div className="flex w-full max-w-[400px] items-center justify-between gap-3 border border-hairline bg-surface px-4 py-2.5 focus-within:border-hairline-strong">
                <div className="flex flex-1 items-center gap-2.5">
                  <Search className="h-3.5 w-3.5 shrink-0 text-ink-muted" />
                  <input
                    ref={inputRef}
                    type="search"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search essays, topics, or code..."
                    aria-label="Search blog posts"
                    className="w-full bg-transparent text-[15px] text-ink placeholder:text-ink-muted focus:outline-none"
                  />
                </div>
                <kbd className="border border-hairline bg-canvas px-1.5 py-0.5 text-mono-meta text-ink-muted">
                  /
                </kbd>
              </div>

              {/* Tag Filters */}
              <div className="flex flex-wrap items-center gap-2">
                {allTags.map((tag) => {
                  const isAct = activeTag === tag;
                  return (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => setActiveTag(tag)}
                      className={`cursor-pointer border border-hairline px-3 py-2 text-mono-label transition-colors ${
                        isAct
                          ? "bg-inverse text-ink-inverse"
                          : "bg-surface text-ink-secondary hover:border-hairline-strong hover:text-ink"
                      }`}
                    >
                      {tag === "ALL" ? `ALL (${posts.length})` : tag}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Filtered Article List */}
      <section>
        <div className="mx-auto w-full max-w-[1440px] px-6 pb-22 sm:px-12 lg:px-32">
          {isEmpty ? (
            <div className="flex flex-col gap-6 border border-hairline bg-surface p-8 sm:p-12">
              <div className="flex max-w-[580px] flex-col gap-3">
                <span className="text-mono-label text-ink-muted">
                  STAY TUNED · 0 POSTS
                </span>
                <h2 className="text-display-card text-ink">
                  NOTHING PUBLISHED JUST YET.
                </h2>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <a
                  href="https://bsky.app/profile/bembot.bsky.social"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="border border-hairline bg-canvas px-4 py-2.5 text-mono-meta text-ink transition-colors hover:border-hairline-strong hover:bg-elevated"
                >
                  Follow on Bluesky ↗
                </a>
                <Link
                  href="/work"
                  className="border border-hairline bg-canvas px-4 py-2.5 text-mono-meta text-ink-secondary transition-colors hover:border-hairline-strong hover:bg-elevated hover:text-ink"
                >
                  Browse Work →
                </Link>
              </div>
            </div>
          ) : filtered.length === 0 ? (
            <div className="border border-hairline bg-surface p-10 text-center text-[15px] text-ink-secondary">
              {query.trim()
                ? `No essays match “${query}”.`
                : `No essays tagged ${activeTag}.`}
            </div>
          ) : (
            <div className="border border-hairline">
              {filtered.map((post, idx) => (
                <Link
                  key={post.slug}
                  href={`/blog/${post.slug}`}
                  className={`group flex flex-col gap-4 bg-canvas p-6 transition-colors hover:bg-surface md:flex-row md:items-start md:gap-8 ${
                    idx < filtered.length - 1 ? "border-b border-hairline" : ""
                  }`}
                >
                  <div className="flex shrink-0 flex-row gap-4 md:w-36 md:flex-col md:gap-1.5">
                    <span className="text-mono-label text-ink">
                      {post.displayDate}
                    </span>
                    <span className="text-mono-meta text-ink-muted">
                      {post.readingTime}
                    </span>
                  </div>

                  <div className="flex flex-1 flex-col gap-2">
                    <h2 className="text-[18px] font-medium tracking-tight text-ink">
                      {post.title}
                    </h2>
                    <p className="text-[15px] leading-6 text-ink-secondary">
                      {post.excerpt}
                    </p>
                    <div className="flex flex-wrap items-center gap-2.5 pt-0.5 text-mono-label text-ink-muted">
                      {post.bskyReplies !== null ? (
                        <>
                          <span>BLUESKY · {post.bskyReplies} REPLIES</span>
                          <span>·</span>
                          <span className="flex items-center gap-1">
                            <HeartIcon size={12} />
                            <span>{post.bskyLikes ?? 0}</span>
                          </span>
                        </>
                      ) : (
                        <span>BLUESKY DISCUSSION</span>
                      )}
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center self-end md:self-center">
                    <span className="text-lg text-ink transition-transform duration-200 group-hover:translate-x-1">
                      →
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
