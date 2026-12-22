import { buildCode } from "@/lib/code";

// Highlighted once, at build time, so visitors never download a highlighter.
export const dynamic = "force-static";

export async function GET() {
  return Response.json(await buildCode());
}
