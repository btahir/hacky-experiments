import JFKClient from './jfk-client'
import { Metadata } from 'next'
import { microMetadata } from '@/lib/micro-experiments'

export const metadata: Metadata = microMetadata('jfk')

function JFKPage() {
  return <JFKClient />
}

export default JFKPage
