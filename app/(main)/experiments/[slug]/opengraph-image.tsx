import { fetchPostSlugs } from '@/lib/content/experiments'
import { experimentOgImage } from '@/lib/og/cards'

export const alt = 'Hacky Experiments experiment preview'
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

export async function generateStaticParams() {
  return (await fetchPostSlugs()).map((slug) => ({ slug }))
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  return experimentOgImage((await params).slug)
}
