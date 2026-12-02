import type { Metadata } from "next";
import { TOOL_CATEGORIES } from "@/lib/constants";
import { BookmarksClient } from "@/components/tools/bookmarks-client";

export const metadata: Metadata = {
  title: "Tools",
  description:
    "The hardware, design software, engineering stack, and living library of bookmarks I rely on.",
};

export default function ToolsPage() {
  return (
    <div className="w-full">
      {/* Header */}
      <section>
        <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-3.5 px-6 pb-14 pt-18 sm:px-12 lg:px-32">
          <span className="text-mono-label text-ink-muted">
            UPDATED DEC 2026
          </span>
          <h1 className="text-display-hero text-ink">TOOLS</h1>
          <p className="max-w-[700px] text-[18px] leading-7 text-ink-secondary">
            The hardware, design software, engineering stack, and living library
            of links I come back to every week.
          </p>
        </div>
      </section>

      {/* Setup & Stack 2x2 Swiss Grid */}
      <section>
        <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-7 px-6 pb-16 sm:px-12 lg:px-32">
          <h2 className="text-display-section text-ink">SETUP & STACK</h2>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {TOOL_CATEGORIES.map((category) => (
              <div
                key={category.title}
                className="flex flex-col border border-hairline bg-surface"
              >
                <div className="border-b border-hairline bg-canvas px-6 py-3.5">
                  <h3 className="text-mono-label text-ink">
                    {category.title.toUpperCase()}
                  </h3>
                </div>
                <ul className="flex flex-col gap-4.5 p-6">
                  {category.items.map((item) => (
                    <li key={item.name} className="flex flex-col gap-0.5">
                      {item.href ? (
                        <a
                          href={item.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="w-fit text-[18px] font-medium tracking-tight text-ink underline decoration-1 underline-offset-4 transition-opacity hover:opacity-75"
                        >
                          {item.name}
                        </a>
                      ) : (
                        <span className="text-[18px] font-medium tracking-tight text-ink">
                          {item.name}
                        </span>
                      )}
                      <span className="text-[13px] leading-5 text-ink-secondary">
                        {item.description}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Filterable Bookmarks Index */}
      <section>
        <div className="mx-auto w-full max-w-[1440px] px-6 pb-22 sm:px-12 lg:px-32">
          <BookmarksClient />
        </div>
      </section>
    </div>
  );
}
