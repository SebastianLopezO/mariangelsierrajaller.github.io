import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { prerenderRoutes } from "@/lib/paths";
import {
  EDUCATION_ART,
  EXPERIENCE_ART,
  PROJECT_ART,
  SERVICE_ART,
  SKILL_ART,
} from "@/content/shared/art";

const rootDir = path.resolve(__dirname, "../..");
const distDir = path.resolve(rootDir, "dist");

describe("dist production build artifacts", () => {
  it("contains all 56 prerendered route HTML files plus root and 404", () => {
    const routes = prerenderRoutes();
    expect(routes.length).toBe(56);

    expect(fs.existsSync(path.resolve(distDir, "index.html"))).toBe(true);
    expect(fs.existsSync(path.resolve(distDir, "404.html"))).toBe(true);

    for (const r of routes) {
      const htmlPath = path.resolve(distDir, r, "index.html");
      expect(fs.existsSync(htmlPath)).toBe(true);

      const html = fs.readFileSync(htmlPath, "utf8");
      expect(html).toContain('data-head="title"');
      expect(html).toContain('data-head="canonical"');
      expect(html).toContain('hreflang="x-default"');

      const ldMatch = html.match(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/);
      expect(ldMatch).not.toBeNull();
      const parsed = JSON.parse(ldMatch![1]) as { "@context": string; "@graph": unknown[] };
      expect(parsed["@context"]).toBe("https://schema.org");
      expect(parsed["@graph"].length).toBeGreaterThanOrEqual(3);

      expect(html.toLowerCase()).not.toContain("santino-essence.lovable.app");
      expect(html.toLowerCase()).not.toContain("lorem ipsum");
    }
  });

  it("contains SEO metadata files and precompressed gzip/brotli siblings", () => {
    for (const file of ["sitemap.xml", "robots.txt", "llms.txt", "page-dates.json"]) {
      const full = path.resolve(distDir, file);
      expect(fs.existsSync(full)).toBe(true);
      if (fs.statSync(full).size >= 512) {
        expect(fs.existsSync(`${full}.gz`)).toBe(true);
        expect(fs.existsSync(`${full}.br`)).toBe(true);
      }
    }

    const sitemap = fs.readFileSync(path.resolve(distDir, "sitemap.xml"), "utf8");
    expect(sitemap).toContain("https://mariangelsierrajaller.github.io/es");
    expect(sitemap).toContain("https://mariangelsierrajaller.github.io/en");
    expect(sitemap).not.toContain("santino-essence.lovable.app");
  });

  it("contains 6 resume PDFs, 6 CV WebP previews, 12 OG JPG cards, and 5 responsive portrait variants", () => {
    for (const lang of ["es", "en"]) {
      for (const variant of ["admin", "tech", "ats"]) {
        const pdf = path.resolve(distDir, "cv", `cv-mariangel-sierra-${lang}-${variant}.pdf`);
        expect(fs.existsSync(pdf)).toBe(true);
        expect(fs.statSync(pdf).size).toBeGreaterThan(1024);

        const preview = path.resolve(
          distDir,
          "cv",
          "previews",
          `cv-mariangel-sierra-${lang}-${variant}.webp`,
        );
        expect(fs.existsSync(preview)).toBe(true);
        expect(fs.statSync(preview).size).toBeGreaterThan(10240);
      }
    }

    const ogFiles = fs.readdirSync(path.resolve(distDir, "og")).filter((f) => f.endsWith(".jpg"));
    expect(ogFiles.length).toBe(12);

    for (const variant of [
      "portrait-400.webp",
      "portrait-400.avif",
      "portrait-800.webp",
      "portrait-800.avif",
      "portrait-800.jpg",
    ]) {
      expect(fs.existsSync(path.resolve(distDir, "images", variant))).toBe(true);
    }
  });

  it("contains generated PWA icons, bespoke domain SVG illustrations, and Aburra Valley SVG layers", () => {
    for (const iconFile of [
      "icon.svg",
      "favicon.ico",
      "favicon-96x96.png",
      "apple-touch-icon.png",
      "icon-192.png",
      "icon-512.png",
      "icon-maskable-192.png",
      "icon-maskable-512.png",
      "site.webmanifest",
    ]) {
      expect(fs.existsSync(path.resolve(distDir, iconFile))).toBe(true);
    }

    const allArtFiles = [
      ...Object.values(PROJECT_ART),
      ...Object.values(SERVICE_ART),
      ...Object.values(SKILL_ART),
      ...Object.values(EXPERIENCE_ART),
      ...Object.values(EDUCATION_ART),
    ];
    expect(allArtFiles.length).toBe(25);
    for (const art of allArtFiles) {
      const full = path.resolve(distDir, art.file.replace(/^\//, ""));
      expect(fs.existsSync(full)).toBe(true);
      expect(fs.statSync(full).size).toBeGreaterThan(200);
    }

    const valleyDir = path.resolve(distDir, "illustrations", "valley");
    const valleySvgs = fs.readdirSync(valleyDir).filter((f) => f.endsWith(".svg"));
    expect(valleySvgs.length).toBe(27);
  });
});
