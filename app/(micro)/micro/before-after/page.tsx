import BeforeAfterClient from "./before-after-client";
import { Metadata } from "next";
import { microMetadata } from "@/lib/micro-experiments";

export const metadata: Metadata = microMetadata('before-after')

export default function BeforeAfterPage() {
  return <BeforeAfterClient />;
}
