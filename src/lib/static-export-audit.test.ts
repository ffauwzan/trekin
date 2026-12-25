// @vitest-environment node
import { readFileSync, readdirSync, statSync } from "node:fs"
import { join, resolve } from "node:path"
import { describe, expect, it } from "vitest"

const ROOT = resolve(process.cwd())

function read(relativePath: string): string {
  return readFileSync(join(ROOT, relativePath), "utf8")
}

function tsxFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((entry) => {
    const full = join(dir, entry)
    if (statSync(full).isDirectory()) return tsxFiles(full)
    return entry.endsWith(".tsx") && !entry.includes(".test.") ? [full] : []
  })
}

function headerBlock(content: string, path: string): Record<string, string> {
  const lines = content.split(/\r?\n/)
  const start = lines.findIndex((line) => line.trim() === path)
  expect(start, `blok _headers untuk ${path} tidak ditemukan`).toBeGreaterThanOrEqual(0)

  const headers: Record<string, string> = {}
  for (let i = start + 1; i < lines.length; i += 1) {
    const line = lines[i]
    if (line.trim() === "") break
    const match = line.match(/^\s{2}([A-Za-z-]+):\s*(.+?)\s*$/)
    if (match) headers[match[1].toLowerCase()] = match[2]
  }
  return headers
}

describe("audit aset static export", () => {
  it("memasang header keamanan wajib tanpa Access-Control-Allow-Origin: *", () => {
    const content = read("public/_headers")
    const headers = headerBlock(content, "/*")

    expect(headers["x-content-type-options"]).toBe("nosniff")
    expect(headers["referrer-policy"]).toBe("strict-origin-when-cross-origin")
    expect(headers["x-frame-options"]).toBe("DENY")

    const csp = headers["content-security-policy"] ?? ""
    for (const directive of [
      "default-src 'self'",
      "frame-ancestors 'none'",
      "object-src 'none'",
      "base-uri 'self'",
      "worker-src 'self'",
    ]) {
      expect(csp).toContain(directive)
    }

    const permissions = headers["permissions-policy"] ?? ""
    expect(permissions).toContain("camera=()")
    expect(permissions).toContain("microphone=()")
    expect(permissions).toContain("geolocation=()")

    expect(Object.keys(headers)).not.toContain("access-control-allow-origin")
    expect(content).not.toMatch(/Access-Control-Allow-Origin:\s*\*/i)

    const swHeaders = headerBlock(content, "/sw.js")
    expect(swHeaders["cache-control"]).toBe("no-cache")
    expect(swHeaders["service-worker-allowed"]).toBe("/")
  })

  it("menyediakan OG image 1200x630, sitemap, dan robots yang tidak mengindeks halaman privat", () => {
    const png = readFileSync(join(ROOT, "public/og-image.png"))
    expect(png.subarray(0, 8).toString("hex")).toBe("89504e470d0a1a0a")
    expect(png.readUInt32BE(16)).toBe(1200)
    expect(png.readUInt32BE(20)).toBe(630)

    const layout = read("src/app/layout.tsx")
    expect(layout).toContain('"/og-image.png"')
    expect(layout).toContain("width: 1200")
    expect(layout).toContain("height: 630")
    expect(layout).not.toContain("/icon-512.png")

    const sitemap = read("public/sitemap.xml")
    expect(sitemap).toContain("<urlset")
    for (const route of ["/", "/masuk", "/ajukan-akses", "/overview", "/today"]) {
      expect(sitemap).toContain(`https://trekin-121.pages.dev${route}`)
    }
    for (const priv of ["/admin", "/student", "/wa-preview"]) {
      expect(sitemap).not.toContain(`pages.dev${priv}`)
    }

    const robots = read("public/robots.txt")
    expect(robots).toContain("Disallow: /admin")
    expect(robots).toContain("Sitemap: https://trekin-121.pages.dev/sitemap.xml")
  })

  it("menyamakan theme_color manifest dengan meta theme-color light", () => {
    const first = JSON.parse(read("public/manifest.json")) as { theme_color: string }
    const second = JSON.parse(read("public/images/manifest.json")) as {
      theme_color: string
    }
    const layout = read("src/app/layout.tsx")

    expect(first.theme_color).toBe("#FAF7EE")
    expect(second.theme_color).toBe(first.theme_color)
    expect(layout).toContain('color: "#FAF7EE"')
    expect(layout).toContain('color: "#121513"')
  })

  it("tidak memakai em dash pada teks metadata dan manifest", () => {
    const layout = read("src/app/layout.tsx")
    const first = JSON.parse(read("public/manifest.json")) as { name: string }
    const second = JSON.parse(read("public/images/manifest.json")) as {
      name: string
    }

    const emDash = "\u2014"
    expect(layout).not.toContain(emDash)
    expect(first.name).not.toContain(emDash)
    expect(second.name).not.toContain(emDash)
  })

  it("mendaftarkan service worker yang meng-cache aset statis dan melewati /api/", () => {
    const sw = read("public/sw.js")
    expect(sw).toContain("trekin-static-v1")
    expect(sw).toContain("install")
    expect(sw).toContain("activate")
    expect(sw).toContain("fetch")
    expect(sw).toContain("/api/")
    expect(read("src/app/layout.tsx")).toContain("ServiceWorkerRegistrar")
  })

  it("tidak ada <Link> yang memicu prefetch RSC dan tidak ada preload hero manual", () => {
    const files = tsxFiles(join(ROOT, "src")).filter(
      (file) => !file.endsWith("app-link.tsx")
    )
    const withBareLink = files.filter((file) =>
      /<Link[\s>]/.test(readFileSync(file, "utf8"))
    )
    expect(withBareLink).toEqual([])

    const landing = read("src/app/page.tsx")
    expect(landing).not.toContain('imageSizes="1200w"')
    expect(landing).toContain("preload")
  })
})
