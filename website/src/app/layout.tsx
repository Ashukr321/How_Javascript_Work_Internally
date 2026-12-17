import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Script from "next/script";
import { SITE } from "@/lib/site";
import SwRegister from "@/components/SwRegister";
import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: SITE.name, template: `%s | ${SITE.name}` },
  description: SITE.description,
  keywords: SITE.keywords,
  applicationName: SITE.name,
  appleWebApp: { capable: true, statusBarStyle: "black-translucent", title: SITE.shortName },
  openGraph: {
    type: "website",
    siteName: SITE.name,
    title: SITE.name,
    description: SITE.description,
    url: "/",
  },
  twitter: { card: "summary", title: SITE.name, description: SITE.description },
  alternates: { canonical: "/" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#09090b" },
  ],
};

// Runs before paint so the saved theme never flashes. Dark is the default.
const THEME_SCRIPT = `try{document.documentElement.classList.toggle("dark",localStorage.getItem("theme")!=="light")}catch(e){}`;

// Runs before paint so the saved zoom never makes the page jump. Anything the controls can't produce is ignored.
const ZOOM_SCRIPT = `try{var z=Number(localStorage.getItem("zoom"));if(z>=70&&z<=160&&z%10===0)document.documentElement.style.setProperty("--zoom",z+"%")}catch(e){}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`dark ${geistSans.variable} ${geistMono.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="min-h-full bg-background font-sans text-foreground">
        <Script id="theme" strategy="beforeInteractive">
          {THEME_SCRIPT}
        </Script>
        {/* Not next/script: its beforeInteractive waits for the JS bundle, which is after first paint. */}
        <script id="zoom" dangerouslySetInnerHTML={{ __html: ZOOM_SCRIPT }} />
        {children}
        <SwRegister />
      </body>
    </html>
  );
}
