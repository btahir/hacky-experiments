import TimeTravelerApp from './time-traveler-client'
import { Metadata } from 'next'
import { microMetadata } from '@/lib/micro-experiments'

export const metadata: Metadata = microMetadata('time-traveler')

export const maxDuration = 60

export default function TimeTravelerPage() {
  return <TimeTravelerApp />
}