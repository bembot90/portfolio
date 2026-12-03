# alberto.page — Portfolio v2

Personal portfolio and writing site for **Alberto Vildosola** built with a stark Swiss editorial aesthetic, Tanker + Geist + Geist Mono typography, interactive Three.js metallic sculptures, and zero-database Bluesky AT Protocol comments.

## Stack

- **Framework:** Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS v4
- **Typography:** `Tanker` (local `.woff2`), `Geist` & `Geist Mono` (`next/font/google`)
- **3D WebGL:** `three`, `@react-three/fiber`, `@react-three/drei` (procedural metallic geometry + colored `<Lightformer>` studio rigs + drop-in `.glb` support)
- **MDX & Code:** `next-mdx-remote`, `gray-matter`, `rehype-pretty-code` (Shiki dual themes), `remark-gfm`, `rehype-slug`
- **Social:** Public Bluesky AT Protocol API (`public.api.bsky.app`) for live likes, reposts, and nested replies
- **Motion:** `motion` for smooth accordion and scroll progress transitions

## Development

Use Node 24 (`.nvmrc`) and `pnpm`:

```bash
pnpm install
pnpm dev
```

## Authoring Content

### New Blog Post (`content/blog/<slug>.mdx`)

```mdx
---
title: "Post Title"
excerpt: "One-sentence summary."
date: "2026-12-02"
tags: ["DESIGN ENG", "CRAFT"]
bskyPostUrl: "https://bsky.app/profile/bembot.bsky.social/post/..."
---
```

Once `bskyPostUrl` is added, likes, reposts, and nested replies automatically sync from Bluesky with 5-minute ISR caching.

### Custom 3D `.glb` Models

Featured work pieces render procedural metallic sculptures by default. To swap in a custom Cinema 4D or Blender model, drop the file in `public/models/<slug>.glb` and add `modelUrl: "/models/<slug>.glb"` to the project's frontmatter in `content/work/<slug>.mdx`.

### Live Tools & Bookmarks (Raindrop.io)

`/tools` queries your entire Raindrop.io library by tag with 5-minute ISR caching (no duplicate bookmarks needed; falls back to `lib/constants.ts` if unset):

1. Create a personal app in Raindrop (`Settings → Integrations → For Developers`) and copy its **Test Token**.
2. Add `RAINDROP_TOKEN` to `.env.local` and your Vercel project env vars (see `.env.example`).
3. Tag any bookmark anywhere in Raindrop:
   - **Setup & Stack:** tag with `portfolio-tool` plus a category tag (e.g. `design`, `engineering`, `desktop & utilities`). `note` (or `excerpt`) sets the description.
   - **Bookmarks:** tag with `portfolio-bookmark` plus optional topic tags (e.g. `design`, `computing`, `web`) for the filter pills. Control tags are stripped automatically.

### Resume PDF

Place your exported resume PDF at `public/alberto-vildosola-resume.pdf` to wire up the **Download Resume PDF ↓** button on Home.
