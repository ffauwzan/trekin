import type { Metadata, Viewport } from "next"
import Script from "next/script"
import "@awesome.me/webawesome/dist/styles/themes/default.css"
import "./globals.css"

// IMPORT KOMPONEN SWIPE & INDIKATOR
import { SwipeNavigator } from "@/components/layout/swipe-navigator"
import { PageIndicator } from "@/components/layout/page-indicator"

const description =
  "Platform belajar SNBT dengan sistem ekspedisi, timer fokus, dan pengulangan terjadwal."

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "http://localhost:3000")

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Trekin - Taklukkan SNBT",
    template: "%s | Trekin",
  },
  description,
  applicationName: "Trekin",
  openGraph: {
    type: "website",
    locale: "id_ID",
    siteName: "Trekin",
    title: "Trekin - Taklukkan SNBT",
    description,
    images: [
      {
        url: "/images/campus-hero.webp",
        width: 2548,
        height: 1536,
        alt: "Trekin - Platform belajar SNBT",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Trekin - Taklukkan SNBT",
    description,
    images: ["/images/campus-hero.webp"],
  },
}

export const viewport: Viewport = {
  viewportFit: "cover",
  colorScheme: "light dark",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f7f8f7" },
    { media: "(prefers-color-scheme: dark)", color: "#111315" },
  ],
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="id" suppressHydrationWarning>
      <head>
        <link
          rel="preload"
          href="/fonts/PlusJakartaSans-VariableFont_wght.ttf"
          as="font"
          type="font/ttf"
          crossOrigin="anonymous"
        />
        <Script
          id="trekin-theme-init"
          strategy="beforeInteractive"
          dangerouslySetInnerHTML={{
            __html: `
              (() => {
                try {
                  const stored = localStorage.getItem('trekin-theme');
                  const systemDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
                  const isDark =
                    stored === 'dark' ||
                    (stored === 'system' && systemDark);
                  if (isDark) document.documentElement.classList.add('dark');
                } catch {}
              })();
            `,
          }}
        />
      </head>
      <body className="font-sans overflow-x-hidden">
        {/* BUNGKUS CHILDREN DENGAN SWIPE NAVIGATOR */}
        <SwipeNavigator>
          {children}
        </SwipeNavigator>

        {/* TITIK INDIKATOR HALAMAN */}
        <PageIndicator />
      </body>
    </html>
  )
}
