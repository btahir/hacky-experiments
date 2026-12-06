import { microMetadata } from '@/lib/micro-experiments'

export const metadata = microMetadata('gif-face-swap')

export default function GifFaceSwapLayout({ children }: { children: React.ReactNode }) {
  return children
}
