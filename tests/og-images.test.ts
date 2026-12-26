import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { ARTICLES } from "@/lib/articles";
import { OG_HEIGHT, OG_WIDTH, PAGE_OG_IMAGE } from "@/lib/og";
import { markdownMetadata } from "@/components/MarkdownPage";
import { loadMarkdown } from "@/lib/markdown";

function pngSize(buf: Buffer): { width: number; height: number } {
  return {
    width: buf.readUInt32BE(16),
    height: buf.readUInt32BE(20),
  };
}

function jpegSize(buf: Buffer): { width: number; height: number } {
  let i = 2;
  while (i < buf.length - 8) {
    if (buf[i] !== 0xff) {
      i += 1;
      continue;
    }
    const marker = buf[i + 1];
    if (marker === 0xc0 || marker === 0xc1 || marker === 0xc2) {
      return {
        height: buf.readUInt16BE(i + 5),
        width: buf.readUInt16BE(i + 7),
      };
    }
    const len = buf.readUInt16BE(i + 2);
    i += 2 + len;
  }
  throw new Error("JPEG SOF not found");
}

function imageSize(filePath: string): { width: number; height: number } {
  const buf = fs.readFileSync(filePath);
  if (buf[0] === 0x89 && buf[1] === 0x50) return pngSize(buf);
  if (buf[0] === 0xff && buf[1] === 0xd8) return jpegSize(buf);
  throw new Error(`unsupported image ${filePath}`);
}

function ogImagesFromMarkdown(): string[] {
  const root = path.join(process.cwd(), "content");
  const files: string[] = [];
  function walk(dir: string) {
    for (const name of fs.readdirSync(dir)) {
      const abs = path.join(dir, name);
      if (fs.statSync(abs).isDirectory()) walk(abs);
      else if (name.endsWith(".md")) files.push(abs);
    }
  }
  walk(root);
  const images: string[] = [];
  for (const file of files) {
    const raw = fs.readFileSync(file, "utf8");
    const match = raw.match(/^og_image:\s*(.+)$/m);
    if (match) images.push(match[1]!.trim().replace(/^["']|["']$/g, ""));
  }
  return images;
}

describe("OG images", () => {
  it("uses exact 1200x630 files for every declared og_image", () => {
    const paths = [
      ...Object.values(PAGE_OG_IMAGE),
      ...ARTICLES.map((article) => article.ogImage),
      ...ogImagesFromMarkdown(),
    ];
    const unique = [...new Set(paths)];
    expect(unique.length).toBeGreaterThan(0);
    for (const rel of unique) {
      const abs = path.join(process.cwd(), "public", rel.replace(/^\//, ""));
      expect(fs.existsSync(abs), rel).toBe(true);
      const size = imageSize(abs);
      expect(size, rel).toEqual({ width: OG_WIDTH, height: OG_HEIGHT });
    }
  });

  it("sets twitter summary_large_image, @ivelini, and 1200x630 on article pages", () => {
    const meta = markdownMetadata(
      loadMarkdown("articles/throw-the-leader-arm-away.md"),
      "/throw-the-leader-arm-away/",
    );
    expect(meta.twitter.card).toBe("summary_large_image");
    expect(meta.twitter.site).toBe("@ivelini");
    expect(meta.twitter.creator).toBe("@ivelini");
    expect(meta.openGraph.images[0].width).toBe(1200);
    expect(meta.openGraph.images[0].height).toBe(630);
  });
});
