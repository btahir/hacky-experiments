import { experimentsIndexOgImage } from '@/lib/og/cards'

export const alt = 'Hacky Experiments section preview'
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

export default function Image() {
  return experimentsIndexOgImage()
}
