import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as SonnerToaster } from "@/components/ui/sonner";
import { ThemeProvider } from "@/components/theme-provider";
import { AppShell } from "@/components/app-shell";
import { QueryProvider } from "@/components/query-provider";

const geistSans = localFont({
  src: "../../node_modules/next/dist/next-devtools/server/font/geist-latin.woff2",
  variable: "--font-geist-sans",
  display: "swap",
});

const geistMono = localFont({
  src: "../../node_modules/next/dist/next-devtools/server/font/geist-mono-latin.woff2",
  variable: "--font-geist-mono",
  display: "swap",
});

const spaceGrotesk = localFont({
  src: "../../node_modules/next/dist/next-devtools/server/font/geist-latin.woff2",
  variable: "--font-space-grotesk",
  display: "swap",
});

export const metadata: Metadata = {
  title: "VyxFlix | Filmes e séries",
  description: "Descubra filmes e séries, acompanhe sua lista e histórico e configure suas próprias fontes de mídia.",
  keywords: ["VyxFlix", "filmes", "séries", "TMDB", "histórico", "descoberta de mídia"],
  authors: [{ name: "VyxFlix" }],
  applicationName: "VyxFlix",
  icons: {
    icon: "/logo.svg",
  },
  openGraph: {
    title: "VyxFlix | Filmes e séries",
    description: "Descubra e acompanhe filmes e séries em um só lugar.",
    siteName: "VyxFlix",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "VyxFlix",
    description: "Descubra e acompanhe filmes e séries.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR" className="dark" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} ${spaceGrotesk.variable} antialiased bg-background text-foreground min-h-screen flex flex-col`}
      >
        <ThemeProvider
          attribute="class"
          defaultTheme="dark"
          enableSystem={false}
          disableTransitionOnChange
        >
          <QueryProvider>
            <AppShell>{children}</AppShell>
            <Toaster />
            <SonnerToaster position="bottom-right" theme="dark" />
          </QueryProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
