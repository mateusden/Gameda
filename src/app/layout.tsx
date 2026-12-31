import type { Metadata } from "next";
import "./globals.css";
import { Suspense } from "react";
import Link from "next/link";
import { SITE_DESCRIPTION, SITE_URL } from "@/lib/site";
import Header from "@/components/layout/header";
import { Audiowide, Space_Grotesk, Ubuntu } from "next/font/google";
import { Analytics } from "@vercel/analytics/next"

const audiowide = Audiowide({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-audiowide",
  display: "swap",
});

const ubuntu = Ubuntu({
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  variable: "--font-ubuntu",
  display: "swap",
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-space-grotesk",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  // Preencha as variáveis na Vercel para verificar o site no Google e no Bing
  verification: {
    google: process.env.GOOGLE_SITE_VERIFICATION,
    other: process.env.BING_SITE_VERIFICATION
      ? { "msvalidate.01": process.env.BING_SITE_VERIFICATION }
      : {},
  },
  title: {
    default: "Gameda",
    template: "%s | Gameda",
  },
  description: SITE_DESCRIPTION,
  openGraph: {
    siteName: "Gameda",
    locale: "pt_BR",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="pt-BR"
      className={`${audiowide.variable} ${ubuntu.variable} ${spaceGrotesk.variable}`}
    >
      <body className="min-h-screen flex flex-col selection:bg-gameda-primary selection:text-white">
        <Suspense
          fallback={
            <div className="h-28 md:h-20 border-b border-gameda-border bg-gameda-bg" />
          }
        >
          <Header />
        </Suspense>

        <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
          {children}
        </main>

        <footer className="w-full border-t border-gameda-border bg-gameda-bg/95">
          <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-6 text-sm text-gameda-muted sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8">
            <p>
              Dados de jogos por{" "}
              <a
                href="https://www.igdb.com"
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-gameda-text transition-colors hover:text-gameda-primary"
              >
                IGDB.com
              </a>
            </p>

            <nav aria-label="Informações legais" className="flex items-center gap-6">
              <Link
                href="/termos"
                className="font-medium text-gameda-text transition-colors hover:text-gameda-primary"
              >
                Termos de uso
              </Link>
              <Link
                href="/privacidade"
                className="font-medium text-gameda-text transition-colors hover:text-gameda-primary"
              >
                Privacidade
              </Link>
            </nav>
          </div>
        </footer>
        <Analytics />
      </body>
    </html>
  );
}
