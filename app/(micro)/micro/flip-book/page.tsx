import FlipBookClient from "./flip-book-client";
import { Metadata } from "next";
import { microMetadata } from "@/lib/micro-experiments";

export const metadata: Metadata = microMetadata('flip-book')

export default function FlipBookPage() {
  return <FlipBookClient />;
}
