import { ImageResponse } from 'next/og'

export const runtime = 'edge'
export const alt = 'Ghost · design-system reality scanner'
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

export default function OgImage() {
  return new ImageResponse(
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: 64,
        background: '#0b0b0c',
        color: '#f5f5f5',
        fontFamily: 'sans-serif',
      }}
    >
      <div style={{ display: 'flex', fontSize: 22, color: '#8a8a90', letterSpacing: 4 }}>
        DESIGN-SYSTEM REALITY SCANNER · v0.4
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
        <div style={{ fontSize: 72, fontWeight: 600, letterSpacing: -2, lineHeight: 1.05 }}>
          Ghost watches your design system in production.
        </div>
        <div style={{ fontSize: 28, color: '#a0a0a8', maxWidth: 900 }}>
          You pick the canon. Ghost measures the drift. You decide what matters.
        </div>
      </div>
      <div style={{ display: 'flex', fontSize: 22, color: '#8a8a90' }}>ghost.rotemgotlieb.com</div>
    </div>,
    size,
  )
}
