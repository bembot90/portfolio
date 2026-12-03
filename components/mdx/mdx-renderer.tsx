import { MDXRemote } from 'next-mdx-remote/rsc'
import remarkGfm from 'remark-gfm'
import rehypeSlug from 'rehype-slug'
import rehypePrettyCode from 'rehype-pretty-code'
import { LightformerDemo } from './lightformer-demo'
import { BeforeAfter } from './before-after'
import { ImageLightbox } from './image-lightbox'
import {
  ArchitectureDiagram,
  Callout,
  GalleryGrid,
  TwoColumnImage,
  YouTubeEmbed,
} from './editorial-blocks'

const mdxComponents = {
  LightformerDemo,
  BeforeAfter,
  ImageLightbox,
  ImageZoom: ImageLightbox,
  Callout,
  ArchitectureDiagram,
  TwoColumnImage,
  GalleryGrid,
  YouTubeEmbed,
}

export function MdxRenderer({ source }: { source: string }) {
  return (
    <div className="editorial-prose">
      <MDXRemote
        source={source}
        components={mdxComponents}
        options={{
          blockJS: false,
          mdxOptions: {
            remarkPlugins: [remarkGfm],
            rehypePlugins: [
              rehypeSlug,
              [
                rehypePrettyCode,
                {
                  keepBackground: false,
                  theme: {
                    light: 'github-light',
                    dark: 'github-dark-default',
                  },
                },
              ],
            ],
          },
        }}
      />
    </div>
  )
}
