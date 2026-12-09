import type { Metadata } from "next";
import { Inter, Unbounded, JetBrains_Mono, Instrument_Serif } from "next/font/google";
import "./globals.css";
import SmoothScroll from "@/components/SmoothScroll";
import Cursor from "@/components/Cursor";
import LampCord from "@/components/LampCord";
import Safe from "@/components/Safe";
import { themeInitScript } from "@/lib/theme";
import { site } from "@/content";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });
const unbounded = Unbounded({ variable: "--font-unbounded", subsets: ["latin"], weight: ["400", "600", "700", "800", "900"] });
const mono = JetBrains_Mono({ variable: "--font-jetbrains", subsets: ["latin"] });
const serif = Instrument_Serif({ variable: "--font-instrument", subsets: ["latin"], weight: "400", style: ["normal", "italic"] });

const title = "Chandan · Full Stack Developer";
const description =
  "Chandan is a freelance Full Stack Developer with 5+ years of experience in React, Next.js, Node.js, Laravel and WordPress. Premium websites and web apps at honest prices.";

// Icons and the share image come from the file conventions in this folder:
// favicon.ico, icon.png, apple-icon.png, opengraph-image.jpg (+ .alt.txt).
export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title,
  description,
  keywords: ["Chandan", "Full Stack Developer", "freelance web developer", "React", "Next.js", "Laravel", "WordPress", "India"],
  authors: [{ name: site.name, url: site.url }],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: "/",
    siteName: "Chandan",
    locale: "en_IN",
    title,
    description: "Premium websites and web apps at honest prices. React, Next.js, Laravel, WordPress.",
  },
  twitter: {
    card: "summary_large_image",
    title,
    description: "Premium websites and web apps at honest prices. React, Next.js, Laravel, WordPress.",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      data-theme="dark"
      suppressHydrationWarning
      className={`${inter.variable} ${unbounded.variable} ${mono.variable} ${serif.variable} antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body suppressHydrationWarning>
        <SmoothScroll>{children}</SmoothScroll>
        <Safe name="LampCord"><LampCord /></Safe>
        <Safe name="Cursor"><Cursor /></Safe>
      </body>
    </html>
  );
}
