import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { ImageResponse } from 'next/og'
import sharp from 'sharp'

// Shared renderer for per-page Open Graph / Twitter card images.
// Cards are prerendered at build time next to the static article pages.

export const ogSize = { width: 1200, height: 630 }
export const ogContentType = 'image/png'

const colors = {
  bg: '#fbf6ec',
  card: '#fcfaf4',
  ink: '#2d1d14',
  muted: '#6d6059',
  primary: '#b2511e',
  subtle: '#fbe2d2',
  border: '#dfd6cb',
}

const fontDir = path.join(process.cwd(), 'lib/og/fonts')
const publicDir = path.join(process.cwd(), 'public')

let fontsPromise: Promise<NonNullable<ConstructorParameters<typeof ImageResponse>[1]>['fonts']> | undefined

function loadFonts() {
  fontsPromise ||= Promise.all([
    readFile(path.join(fontDir, 'fraunces-600.ttf')),
    readFile(path.join(fontDir, 'space-grotesk-500.ttf')),
    readFile(path.join(fontDir, 'space-grotesk-700.ttf')),
    readFile(path.join(fontDir, 'plex-mono-500.ttf')),
  ]).then(([fraunces, grotesk500, grotesk700, mono]) => [
    { name: 'Fraunces', data: fraunces, weight: 600 as const, style: 'normal' as const },
    { name: 'Space Grotesk', data: grotesk500, weight: 500 as const, style: 'normal' as const },
    { name: 'Space Grotesk', data: grotesk700, weight: 700 as const, style: 'normal' as const },
    { name: 'IBM Plex Mono', data: mono, weight: 500 as const, style: 'normal' as const },
  ])
  return fontsPromise
}

function clip(text: string, max: number) {
  const clean = text.replace(/\s+/g, ' ').trim()
  if (clean.length <= max) return clean
  const cut = clean.slice(0, max - 1)
  return `${cut.slice(0, cut.lastIndexOf(' ') > max * 0.6 ? cut.lastIndexOf(' ') : cut.length).replace(/[\s,.;:–-]+$/, '')}…`
}

function titleSize(title: string, wide: boolean) {
  const n = title.length
  if (wide) return n <= 22 ? 92 : n <= 40 ? 78 : n <= 60 ? 64 : 54
  return n <= 14 ? 80 : n <= 26 ? 66 : n <= 44 ? 54 : 46
}

function formatDate(value?: string) {
  if (!value) return undefined
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return undefined
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' })
}

type LoadedImage = { src: string; width: number; height: number }

// Reads an image from public/ (or an HTTPS media CDN) and returns a JPEG data URL.
// 'cover' crops to the box; 'inside' keeps the whole image within it, so wide
// heroes keep their text. sharp also converts WebP/AVIF, which the renderer can't decode.
async function loadImage(
  src: string,
  width: number,
  height: number,
  fit: 'cover' | 'inside',
): Promise<LoadedImage | undefined> {
  try {
    let bytes: Buffer
    if (src.startsWith('/')) {
      const file = path.join(publicDir, decodeURIComponent(src.split('?')[0]))
      if (!file.startsWith(publicDir + path.sep)) return undefined
      bytes = await readFile(file)
    } else if (src.startsWith('https://')) {
      const response = await fetch(src)
      if (!response.ok) return undefined
      bytes = Buffer.from(await response.arrayBuffer())
    } else {
      return undefined
    }
    const { data, info } = await sharp(bytes, { animated: false })
      .resize(width * 2, height * 2, { fit, position: 'centre' })
      .jpeg({ quality: 80 })
      .toBuffer({ resolveWithObject: true })
    return {
      src: `data:image/jpeg;base64,${data.toString('base64')}`,
      width: Math.round(info.width / 2),
      height: Math.round(info.height / 2),
    }
  } catch (error) {
    console.warn(`OG image: could not load ${src}:`, error)
    return undefined
  }
}

function Brand() {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
      <div
        style={{
          width: 30,
          height: 30,
          borderRadius: 8,
          background: colors.primary,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: colors.card,
          fontFamily: 'IBM Plex Mono',
          fontSize: 18,
        }}
      >
        H
      </div>
      <div style={{ fontFamily: 'IBM Plex Mono', fontSize: 20, letterSpacing: 3, color: colors.ink }}>
        HACKY EXPERIMENTS
      </div>
    </div>
  )
}

function Kicker({ label, date }: { label: string; date?: string }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 14, fontFamily: 'IBM Plex Mono', fontSize: 20 }}>
      <div
        style={{
          display: 'flex',
          padding: '6px 14px',
          borderRadius: 999,
          background: colors.subtle,
          color: colors.primary,
          letterSpacing: 2,
        }}
      >
        {label.toUpperCase()}
      </div>
      {date ? <div style={{ color: colors.muted }}>{date}</div> : null}
    </div>
  )
}

function Tags({ tags }: { tags?: string[] }) {
  if (!tags?.length) return null
  return (
    <div style={{ display: 'flex', gap: 10 }}>
      {tags.slice(0, 4).map((tag) => (
        <div
          key={tag}
          style={{
            display: 'flex',
            padding: '6px 14px',
            borderRadius: 999,
            border: `2px solid ${colors.border}`,
            fontFamily: 'IBM Plex Mono',
            fontSize: 18,
            color: colors.muted,
          }}
        >
          {tag}
        </div>
      ))}
    </div>
  )
}

export type OgCard = {
  kicker: string
  title: string
  description?: string
  date?: string
  tags?: string[]
  path: string
  image?: string
  // Up to three images fanned out on the right, for section index cards.
  gallery?: string[]
  byline?: boolean
}

const galleryFrames = [
  { left: 0, top: 40, rotate: -6 },
  { left: 150, top: 150, rotate: 4 },
  { left: 40, top: 280, rotate: -2 },
]

export async function renderOgCard(card: OgCard) {
  const [fonts, hero, avatar, gallery] = await Promise.all([
    loadFonts(),
    card.image ? loadImage(card.image, 476, 470, 'inside') : undefined,
    card.byline ? loadImage('/me.png', 56, 56, 'cover') : undefined,
    Promise.all((card.gallery || []).slice(0, 3).map((src) => loadImage(src, 300, 200, 'cover'))),
  ])
  const shots = gallery.filter((item) => item !== undefined)
  const side = Boolean(hero || shots.length)
  const wide = !side
  const date = formatDate(card.date)
  const domain = 'hackyexperiments.com'

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          background: colors.bg,
          padding: 56,
          fontFamily: 'Space Grotesk',
          color: colors.ink,
          position: 'relative',
        }}
      >
        {/* Accent rail */}
        <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: 14, background: colors.primary, display: 'flex' }} />

        <div style={{ display: 'flex', flexDirection: 'column', flex: 1, justifyContent: 'space-between', paddingRight: side ? 48 : 0 }}>
          <Brand />

          <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
            <Kicker label={card.kicker} date={date} />
            <div
              style={{
                fontFamily: 'Fraunces',
                fontSize: titleSize(card.title, wide),
                lineHeight: 1.04,
                letterSpacing: -1.5,
                color: colors.ink,
                display: 'flex',
              }}
            >
              {clip(card.title, 90)}
            </div>
            {card.description ? (
              <div style={{ fontSize: wide ? 30 : 26, lineHeight: 1.35, color: colors.muted, display: 'flex' }}>
                {clip(card.description, wide ? 150 : 120)}
              </div>
            ) : null}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            {card.byline ? (
              <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                {avatar ? (
                  <img src={avatar.src} width={52} height={52} alt='' style={{ borderRadius: 999, border: `2px solid ${colors.border}` }} />
                ) : null}
                <div style={{ display: 'flex', fontSize: 24, fontWeight: 700 }}>Bilal Tahir</div>
              </div>
            ) : (
              <Tags tags={card.tags} />
            )}
            <div style={{ display: 'flex', fontFamily: 'IBM Plex Mono', fontSize: 20, color: colors.muted }}>
              {side || card.byline ? domain : `${domain}${card.path}`}
            </div>
          </div>
        </div>

        {hero ? (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: 500 }}>
            <div
              style={{
                display: 'flex',
                padding: 12,
                background: colors.card,
                borderRadius: 26,
                border: `2px solid ${colors.border}`,
                boxShadow: '0 24px 48px rgba(45, 29, 20, 0.16)',
                transform: 'rotate(2deg)',
              }}
            >
              <img src={hero.src} width={hero.width} height={hero.height} alt='' style={{ borderRadius: 18, objectFit: 'cover' }} />
            </div>
          </div>
        ) : null}

        {!hero && shots.length ? (
          <div style={{ display: 'flex', position: 'relative', width: 500 }}>
            {shots.map((shot, index) => (
              <div
                key={shot.src.slice(-24)}
                style={{
                  display: 'flex',
                  position: 'absolute',
                  left: galleryFrames[index].left,
                  top: galleryFrames[index].top - 56,
                  padding: 10,
                  background: colors.card,
                  borderRadius: 20,
                  border: `2px solid ${colors.border}`,
                  boxShadow: '0 20px 40px rgba(45, 29, 20, 0.18)',
                  transform: `rotate(${galleryFrames[index].rotate}deg)`,
                }}
              >
                <img src={shot.src} width={shot.width} height={shot.height} alt='' style={{ borderRadius: 14, objectFit: 'cover' }} />
              </div>
            ))}
          </div>
        ) : null}
      </div>
    ),
    { ...ogSize, fonts },
  )
}
