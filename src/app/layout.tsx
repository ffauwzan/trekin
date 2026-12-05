import type { Metadata } from "next"
import Script from "next/script"
import "./globals.css"
import { Providers } from "./providers"

export const metadata: Metadata = {
  title: "Trekin | Dashboard Persiapan UTBK SNBT",
  description:
    "Trekin membantu siswa SMA memantau checklist materi SNBT, skor tryout, timer belajar, target PTN, dan catatan kesalahan dalam satu tempat.",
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
                    (stored === null && systemDark);
                  if (isDark) document.documentElement.classList.add('dark');
                } catch {}
              })();
            `,
          }}
        />
      </head>
      <body className="font-sans">
        <Providers>{children}</Providers>
      </body>
    </html>
  )
}
