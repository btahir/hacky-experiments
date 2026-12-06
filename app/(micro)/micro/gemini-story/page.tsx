import GeminiFlashApp from './gemini-flash-client'
import { Metadata } from 'next'
import { microMetadata } from '@/lib/micro-experiments'

export const metadata: Metadata = microMetadata('gemini-story')

export const maxDuration = 30

export default function GeminiFlashPage() {
  return <GeminiFlashApp />
}
