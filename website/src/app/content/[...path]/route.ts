import fs from "node:fs";
import path from "node:path";
import { CONTENT_ROOT, getContent } from "@/lib/content";

// Only the repo's images and visualizations are servable; everything else is a 404.
export const dynamicParams = false;

export function generateStaticParams() {
  return getContent().assets.map((asset) => ({ path: asset.split("/") }));
}

const TYPES: Record<string, string> = {
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".html": "text/html; charset=utf-8",
};

export async function GET(_req: Request, { params }: { params: Promise<{ path: string[] }> }) {
  const segments = (await params).path.map((s) => {
    try {
      return decodeURIComponent(s);
    } catch {
      return s;
    }
  });
  const asset = segments.join("/");
  if (!getContent().assets.includes(asset)) return new Response("Not found", { status: 404 });

  const file = fs.readFileSync(/*turbopackIgnore: true*/ path.join(/*turbopackIgnore: true*/ CONTENT_ROOT, asset));
  return new Response(file, {
    headers: {
      "Content-Type": TYPES[path.extname(asset).toLowerCase()] ?? "application/octet-stream",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
