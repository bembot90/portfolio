import Link from "next/link";
import { getAllPosts, getFeaturedWork } from "@/lib/content";
import { getBlueskyThread } from "@/lib/bluesky";
import { EMAIL } from "@/lib/constants";
import { FeaturedProjectCard } from "@/components/work/featured-project-card";
import { ExperienceAccordion } from "@/components/work/experience-accordion";
import { HeartIcon } from "@/components/icons/heart-icon";
import { DitherPortrait } from "@/components/shared/dither-portrait";

export default async function HomePage() {
  const featuredWork = getFeaturedWork();
  const latestPosts = getAllPosts().slice(0, 3);

  // Fetch Bluesky counts in parallel for latest posts (gracefully null if unlinked)
  const postThreads = await Promise.all(
    latestPosts.map((p) => getBlueskyThread(p.bskyPostUrl)),
  );

  return (
    <div className="w-full">
      {/* 1. Split Editorial Hero — 740px intro column + 280x280 portrait */}
      <section>
        <div className="mx-auto flex w-full max-w-[1440px] flex-col-reverse items-start justify-between gap-10 px-6 py-16 sm:px-12 md:py-[72px] lg:flex-row lg:items-center lg:gap-12 lg:px-32">
          <div className="flex w-full max-w-[740px] flex-col gap-3">
            <div className="flex flex-col gap-1">
              <h1 className="text-display-card text-ink">
                ALBERTO VILDOSOLA
              </h1>
              <span className="text-mono-label text-ink-muted">
                UPDATED DEC 2, 2026
              </span>
            </div>

            <div className="space-y-3 text-[15px] leading-6 text-ink-secondary">
              <p>I was born in Cuba and now live in Seattle.</p>
              <p>
                I’m currently a freelance UX Design Engineer advising startups
                and building products like{" "}
                <Link
                  href="/work/tinytown"
                  className="text-ink underline decoration-1 underline-offset-4 transition-opacity hover:opacity-75"
                >
                  Tinytown
                </Link>{" "}
                and{" "}
                <a
                  href="https://lickerboard.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-ink underline decoration-1 underline-offset-4 transition-opacity hover:opacity-75"
                >
                  lickerboard
                </a>
                .
              </p>
              <p>
                Previously, I was a Senior UX Designer at Google, where I led
                design for{" "}
                <Link
                  href="/work/keep"
                  className="text-ink underline decoration-1 underline-offset-4 transition-opacity hover:opacity-75"
                >
                  Google Keep
                </Link>{" "}
                and helped define the navigation framework and sidebar for{" "}
                <Link
                  href="/work/gmail"
                  className="text-ink underline decoration-1 underline-offset-4 transition-opacity hover:opacity-75"
                >
                  Gmail
                </Link>
                . Before that, I designed smart home products at{" "}
                <Link
                  href="/work/nest"
                  className="text-ink underline decoration-1 underline-offset-4 transition-opacity hover:opacity-75"
                >
                  Nest
                </Link>
                , which acquired{" "}
                <Link
                  href="/work/revolv"
                  className="text-ink underline decoration-1 underline-offset-4 transition-opacity hover:opacity-75"
                >
                  Revolv
                </Link>
                , where I was the founding designer behind the Revolv Hub and
                mobile apps.
              </p>
              <p>
                I enjoy bridging design and full-stack engineering to build
                software that’s both functional and enjoyable to use, working
                with teams like{" "}
                <Link
                  href="/work/quilt"
                  className="text-ink underline decoration-1 underline-offset-4 transition-opacity hover:opacity-75"
                >
                  Quilt
                </Link>
                ,{" "}
                <Link
                  href="/work/taxcredit"
                  className="text-ink underline decoration-1 underline-offset-4 transition-opacity hover:opacity-75"
                >
                  TaxCredit.ai
                </Link>
                ,{" "}
                <Link
                  href="/work/passpaw"
                  className="text-ink underline decoration-1 underline-offset-4 transition-opacity hover:opacity-75"
                >
                  Passpaw
                </Link>
                , and{" "}
                <Link
                  href="/work/zagaran"
                  className="text-ink underline decoration-1 underline-offset-4 transition-opacity hover:opacity-75"
                >
                  Zagaran
                </Link>
                .
              </p>
              <p>
                You can find me on{" "}
                <a
                  href="https://bsky.app/profile/bembot.bsky.social"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-ink underline decoration-1 underline-offset-4 transition-opacity hover:opacity-75"
                >
                  Bluesky
                </a>{" "}
                or reach me via{" "}
                <a
                  href={`mailto:${EMAIL}`}
                  className="text-ink underline decoration-1 underline-offset-4 transition-opacity hover:opacity-75"
                >
                  email
                </a>
                .
              </p>
            </div>
          </div>

          <DitherPortrait
            src="/me-hero.jpg"
            alt="Portrait of Alberto Vildosola"
            className="h-[220px] w-[220px] sm:h-[260px] sm:w-[260px] lg:h-[320px] lg:w-[320px]"
          />
        </div>
      </section>

      {/* 2. Work — 2x2 Compact Horizontal 3D Metallic Cards */}
      <section>
        <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-10 px-6 pb-20 sm:px-12 lg:px-32">
          <div className="flex items-baseline justify-between gap-4">
            <h2 className="text-display-section text-ink">WORK</h2>
            <Link
              href="/work"
              className="text-mono-label text-ink-secondary underline decoration-1 underline-offset-4 transition-colors hover:text-ink"
            >
              VIEW ALL
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
            {featuredWork.map((project) => (
              <FeaturedProjectCard key={project.slug} project={project} />
            ))}
          </div>
        </div>
      </section>

      {/* 3. Writing — Latest Blog Posts */}
      <section>
        <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-9 px-6 pb-20 sm:px-12 lg:px-32">
          <div className="flex items-baseline justify-between gap-4">
            <h2 className="text-display-section text-ink">WRITING</h2>
            {latestPosts.length > 0 && (
              <Link
                href="/blog"
                className="text-mono-label text-ink-secondary underline decoration-1 underline-offset-4 transition-colors hover:text-ink"
              >
                VIEW ALL
              </Link>
            )}
          </div>

          {latestPosts.length === 0 ? (
            <div className="flex flex-col justify-between gap-6 border border-hairline bg-surface p-6 sm:p-8 md:flex-row md:items-center">
              <div className="flex max-w-[560px] flex-col gap-2">
                <span className="text-mono-label text-ink-muted">
                  STAY TUNED
                </span>
                <h3 className="text-[18px] font-medium tracking-tight text-ink">
                  First posts are in the works.
                </h3>
              </div>

              <a
                href="/rss.xml"
                className="w-fit shrink-0 border border-hairline bg-canvas px-4 py-2.5 text-mono-meta text-ink transition-colors hover:border-hairline-strong hover:bg-elevated"
              >
                Subscribe via RSS ↗
              </a>
            </div>
          ) : (
            <div className="border border-hairline">
              {latestPosts.map((post, idx) => {
                const thread = postThreads[idx];
                return (
                  <Link
                    key={post.slug}
                    href={`/blog/${post.slug}`}
                    className={`group flex flex-col gap-4 bg-canvas p-6 transition-colors hover:bg-surface md:flex-row md:items-start md:gap-8 ${
                      idx < latestPosts.length - 1
                        ? "border-b border-hairline"
                        : ""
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
                      <h3 className="text-[18px] font-medium tracking-tight text-ink">
                        {post.title}
                      </h3>
                      <p className="text-[15px] leading-6 text-ink-secondary">
                        {post.excerpt}
                      </p>
                      {thread && (
                        <div className="flex items-center gap-2.5 pt-0.5 text-mono-label text-ink-muted">
                          <span>BLUESKY · {thread.replyCount} REPLIES</span>
                          <span>·</span>
                          <span className="flex items-center gap-1">
                            <HeartIcon size={12} />
                            <span>{thread.likeCount}</span>
                          </span>
                        </div>
                      )}
                    </div>

                    <div className="flex shrink-0 items-center gap-2 self-end md:self-center">
                      <span className="text-lg text-ink transition-transform duration-200 group-hover:translate-x-1">
                        →
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* 4. Experience & Resume */}
      <section>
        <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-9 px-6 pb-20 sm:px-12 lg:px-32">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h2 className="text-display-section text-ink">EXPERIENCE</h2>
            <a
              href="/alberto-vildosola-resume.pdf"
              download
              className="border border-hairline bg-canvas px-4 py-2.5 text-mono-meta text-ink transition-colors hover:border-hairline-strong hover:bg-surface"
            >
              Download Resume PDF ↓
            </a>
          </div>

          <ExperienceAccordion />
        </div>
      </section>
    </div>
  );
}
