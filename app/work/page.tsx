import type { Metadata } from "next";
import Link from "next/link";
import { getArchiveWork, getFeaturedWork } from "@/lib/content";
import { FeaturedProjectCard } from "@/components/work/featured-project-card";

export const metadata: Metadata = {
  title: "Work",
  description:
    "Selected case studies and shipped products spanning consumer apps, Google-scale design systems, and smart home hardware.",
};

export default function WorkPage() {
  const featured = getFeaturedWork();
  const archive = getArchiveWork();

  return (
    <div className="w-full">
      {/* Header — Clean, no filters or tags */}
      <section>
        <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-3 px-6 pb-14 pt-18 sm:px-12 lg:px-32">
          <h1 className="text-display-hero text-ink">WORK</h1>
          <p className="max-w-[720px] text-[18px] leading-7 text-ink-secondary">
            Case studies spanning solo-founded consumer apps, Google-scale
            design systems, connected home hardware, and early-stage startup
            engagements.
          </p>
        </div>
      </section>

      {/* Featured 3D Case Studies */}
      <section>
        <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-7 px-6 pb-16 sm:px-12 lg:px-32">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
            {featured.map((project) => (
              <FeaturedProjectCard key={project.slug} project={project} />
            ))}
          </div>
        </div>
      </section>

      {/* Complete Shipped Archive */}
      <section>
        <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-6 px-6 pb-22 sm:px-12 lg:px-32">
          <div className="border border-hairline">
            {archive.map((item, idx) => (
              <Link
                key={item.slug}
                href={`/work/${item.slug}`}
                className={`group flex flex-col gap-2 bg-canvas px-5 py-4.5 transition-colors hover:bg-surface md:flex-row md:items-center md:gap-5 ${
                  idx < archive.length - 1 ? "border-b border-hairline" : ""
                }`}
              >
                <span className="w-8 shrink-0 text-mono-meta text-ink-muted">
                  {item.index}
                </span>
                <span className="w-48 shrink-0 text-[18px] font-medium tracking-tight text-ink">
                  {item.title}
                </span>
                <span className="flex-1 text-[15px] text-ink-secondary">
                  {item.summary}
                </span>
                <span className="w-36 shrink-0 text-mono-label text-ink-muted">
                  {item.discipline}
                </span>
                <span className="w-18 shrink-0 text-mono-meta text-ink-secondary">
                  {item.year}
                </span>
                <span className="text-ink-muted transition-transform duration-150 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-ink">
                  ↗
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
