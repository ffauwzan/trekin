import type { Metadata, Viewport } from "next"
import Script from "next/script"
import "@awesome.me/webawesome/dist/styles/themes/default.css"
import "./globals.css"

// IMPORT KOMPONEN SWIPE & INDIKATOR
import { SwipeNavigator } from "@/components/layout/swipe-navigator"
import { PageIndicator } from "@/components/layout/page-indicator"
import { ServiceWorkerRegistrar } from "@/components/layout/service-worker-registrar"

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#FAF7EE" },
    { media: "(prefers-color-scheme: dark)", color: "#121513" },
  ],
}

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL ??
      (process.env.VERCEL_PROJECT_PRODUCTION_URL
        ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
        : "https://trekin-121.pages.dev")
  ),
  title: "Trekin: UTBK-SNBT Study Tracker",
  description:
    "Tracker belajar UTBK-SNBT terstruktur untuk memantau 77 topik, timer fokus, tryout, dan progres harian.",
  manifest: "/manifest.json",
  icons: {
    icon: [
      { url: "/icon.svg", type: "image/svg+xml" },
      { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
    ],
    apple: [{ url: "/apple-icon.png", sizes: "180x180", type: "image/png" }],
  },
  appleWebApp: {
    capable: true,
    title: "Trekin",
    statusBarStyle: "default",
  },
  openGraph: {
    type: "website",
    url: "https://trekin-121.pages.dev",
    title: "Trekin: UTBK-SNBT Study Tracker",
    description:
      "Tracker belajar UTBK-SNBT terstruktur untuk memantau 77 topik, timer fokus, tryout, dan progres harian.",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Trekin, persiapan SNBT lebih terarah",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    images: ["/og-image.png"],
  },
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

        <ServiceWorkerRegistrar />
      </body>
    </html>
  )
}
