import { microOgImage } from '@/lib/og/cards'

export const alt = 'Hacky Experiments micro experiment preview'
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

export default function Image() {
  return microOgImage('gif-face-swap')
}
