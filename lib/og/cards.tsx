import { notFound } from 'next/navigation'
import { fetchAllPosts, fetchPost } from '@/lib/content/experiments'
import { getAllPosts } from '@/lib/mdx'
import { getMicroExperiment, microExperiments } from '@/lib/micro-experiments'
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

// Section index cards for /experiments, /blog and /micro.
export async function experimentsIndexOgImage() {
  const posts = await fetchAllPosts()
  return renderOgCard({
    kicker: `${posts.length} experiments`,
    title: 'Experiments',
    description: 'AI apps, open-source tools and side projects, each with a write-up of how it works.',
    path: '/experiments',
    gallery: posts.slice(0, 3).map((post) => post.heroImage.url),
  })
}

export async function blogIndexOgImage() {
  const posts = await getAllPosts()
  return renderOgCard({
    kicker: `${posts.length} essays`,
    title: 'Blog',
    description: 'Essays on building fast, working with AI and where technology is heading.',
    path: '/blog',
    byline: true,
  })
}

export async function microIndexOgImage() {
  return renderOgCard({
    kicker: `${microExperiments.length} micro experiments`,
    title: 'Micro Experiments',
    description: 'Small tools you can try in the browser: GIF face swaps, flip books, before and after shots and more.',
    tags: [...new Set(microExperiments.flatMap((item) => item.tags))].slice(0, 4),
    path: '/micro',
  })
}
