import { getAllPosts } from '@/lib/mdx'
import { blogOgImage } from '@/lib/og/cards'

export const alt = 'Hacky Experiments blog post preview'
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

export async function generateStaticParams() {
  return (await getAllPosts()).map((post) => ({ slug: post.slug }))
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  return blogOgImage((await params).slug)
}
