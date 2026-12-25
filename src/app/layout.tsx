import type { Metadata, Viewport } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { TRPCProvider } from "~/lib/trpc/provider";
import { ThemeProvider } from "~/components/theme-provider";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#faf9f7" },
    { media: "(prefers-color-scheme: dark)", color: "#0f0e0d" },
  ],
};

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXTAUTH_URL ?? "http://localhost:3000",
  ),
  title: "CritBoard — Team & Client Review Hub",
  description: "Share work-in-progress builds, collect focused feedback, and track review approvals without losing threads in chat.",
  manifest: "/manifest.json",
  openGraph: {
    title: "CritBoard — Team & Client Review Hub",
    description: "Share work-in-progress builds, collect focused feedback, and track review approvals.",
    images: [{ url: "/OG.png", width: 1200, height: 630 }],
    type: "website",
    siteName: "CritBoard",
  },
  twitter: {
    card: "summary_large_image",
    title: "CritBoard — Team & Client Review Hub",
    description: "Share work-in-progress builds, collect focused feedback, and track review approvals.",
    images: ["/OG.png"],
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "CritBoard",
  },
  formatDetection: {
    telephone: false,
  },
  icons: {
    icon: "/favicon.svg",
    apple: "/icon-192.png",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.variable} ${jetbrainsMono.variable} font-sans`}>
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <TRPCProvider>{children}</TRPCProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
