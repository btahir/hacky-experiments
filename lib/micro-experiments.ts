import type { Metadata } from 'next'

// Micro experiments shown on /micro. Shared by the listing page and the
// per-page Open Graph cards.
export type MicroExperiment = {
  id: string
  title: string
  description: string
  icon: string
  tags: string[]
  path: string
}

export const microExperiments: MicroExperiment[] = [
  {
    id: "gemini-story",
    title: "Gemini Flash Experiments",
    description:
      "Explore the multi-modal capabilities of Google's Gemini AI with interactive demos, including a Story Creator, LinkedIn Photo enhancer, and Meme Tailor.",
    icon: "🤖",
    tags: ["Gemini", "Multi-modal"],
    path: "/gemini-story",
  },
  {
    id: "before-after",
    title: "Before After Comparison",
    description:
      "A tool to quickly get a before and after comparison of an image.",
    icon: "📸",
    tags: ["Image"],
    path: "/before-after",
  },
  {
    id: "gif-face-swap",
    title: "GIF Face Swapper",
    description:
      "Search GIFs from GIPHY, upload a face, and swap it with AI.",
    icon: "🎭",
    tags: ["GIF", "GIPHY", "AI"],
    path: "/gif-face-swap",
  },
  {
    id: "jfk",
    title: "The JFK Files",
    description: "Uncover the truth behind one of history's most controversial event.",
    icon: "📜",
    tags: ["Search", "Document"],
    path: "/jfk",
  },
  {
    id: "voice-morph",
    title: "VoiceMorph Studio",
    description:
      "Transform any video by replacing its audio with a target voice using advanced AI speech-to-speech conversion.",
    icon: "🎤",
    tags: ["AI", "Audio", "Video"],
    path: "/voice-morph",
  },
  {
    id: "flip-book",
    title: "Flip Book Generator",
    description:
      "Create animated flip books from your images. Upload multiple photos, adjust playback speed, and generate GIF animations.",
    icon: "📖",
    tags: ["Animation", "Images", "GIF"],
    path: "/flip-book",
  },
  {
    id: "time-traveler",
    title: "Time Traveler",
    description:
      "Create aged versions of photos with AI-powered age progression in 10-year increments. Generate realistic aging effects and customize individual results.",
    icon: "⏳",
    tags: ["AI", "Gemini", "Photos"],
    path: "/time-traveler",
  },
];

export function getMicroExperiment(id: string) {
  const experiment = microExperiments.find((item) => item.id === id)
  if (!experiment) throw new Error(`Unknown micro experiment: ${id}`)
  return experiment
}

// Page metadata for a micro experiment. The preview image comes from the
// folder's opengraph-image.tsx; X reuses it as twitter:image.
export function microMetadata(id: string): Metadata {
  const { title, description, path } = getMicroExperiment(id)
  const url = `/micro${path}`
  return {
    title: `${title} | Hacky Experiments`,
    description,
    alternates: { canonical: url },
    openGraph: { type: 'website', url, title: `${title} | Hacky Experiments`, description },
    twitter: { card: 'summary_large_image', title: `${title} | Hacky Experiments`, description },
  }
}
