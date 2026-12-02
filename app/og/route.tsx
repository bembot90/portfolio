import { ImageResponse } from 'next/og'
import type { NextRequest } from 'next/server'

export const runtime = 'edge'

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const title = searchParams.get('title') ?? 'ALBERTO VILDOSOLA'
  const subtitle =
    searchParams.get('subtitle') ?? 'UX Design Engineer — Seattle, WA'

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          backgroundColor: '#000000',
          color: '#FFFFFF',
          padding: '72px 80px',
          fontFamily: 'system-ui, sans-serif',
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            borderBottom: '1px solid #27272A',
            paddingBottom: '24px',
            fontSize: 18,
            letterSpacing: '0.12em',
            color: '#A1A1AA',
            textTransform: 'uppercase',
          }}
        >
          <span>ALBERTO.PAGE</span>
          <span>SEATTLE, WA</span>
        </div>

        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '24px',
            maxWidth: '980px',
          }}
        >
          <div
            style={{
              fontSize: 68,
              fontWeight: 700,
              lineHeight: 1.06,
              letterSpacing: '-0.02em',
              textTransform: 'uppercase',
            }}
          >
            {title}
          </div>
          <div
            style={{
              fontSize: 28,
              lineHeight: 1.4,
              color: '#A1A1AA',
            }}
          >
            {subtitle}
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            borderTop: '1px solid #27272A',
            paddingTop: '24px',
            fontSize: 16,
            letterSpacing: '0.1em',
            color: '#71717A',
            textTransform: 'uppercase',
          }}
        >
          <span>UX DESIGN ENGINEER · TINYTOWN</span>
          <span>ALBERTO.PAGE</span>
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
    },
  )
}
