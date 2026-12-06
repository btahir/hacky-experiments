import { notFound } from 'next/navigation'
import { fetchPost } from '@/lib/content/experiments'
import { getAllPosts } from '@/lib/mdx'
import { getMicroExperiment } from '@/lib/micro-experiments'
import { renderOgCard } from './render'

export async function experimentOgImage(slug: string) {
  const post = await fetchPost(slug)
  if (!post) notFound()
  return renderOgCard({
    kicker: 'Experiment',
    title: post.title,
    description: post.description,
    date: post.publishDate,
    tags: post.tags,
    path: `/experiments/${post.slug}`,
    image: post.heroImage.url,
  })
}

export async function blogOgImage(slug: string) {
  const post = (await getAllPosts()).find((item) => item.slug === slug)
  if (!post) notFound()
  return renderOgCard({
    kicker: 'Essay',
    title: post.title,
    description: post.excerpt,
    date: post.date,
    path: `/blog/${post.slug}`,
    byline: true,
  })
}

export async function microOgImage(id: string) {
  const experiment = getMicroExperiment(id)
  return renderOgCard({
    kicker: 'Micro experiment',
    title: experiment.title,
    description: experiment.description,
    tags: experiment.tags,
    path: `/micro${experiment.path}`,
  })
}
