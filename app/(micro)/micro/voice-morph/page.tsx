import VoiceMorphClient from "./voice-morph-client";
import { Metadata } from "next";
import { microMetadata } from "@/lib/micro-experiments";

export const metadata: Metadata = microMetadata('voice-morph')

export default function VoiceMorphPage() {
  return <VoiceMorphClient />;
}
