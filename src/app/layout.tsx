import type { Metadata } from "next";
import { Inter, Unbounded, JetBrains_Mono, Instrument_Serif } from "next/font/google";
import "./globals.css";
import SmoothScroll from "@/components/SmoothScroll";
import Cursor from "@/components/Cursor";
import LampCord from "@/components/LampCord";
import { themeInitScript } from "@/lib/theme";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });
const unbounded = Unbounded({ variable: "--font-unbounded", subsets: ["latin"], weight: ["400", "600", "700", "800", "900"] });
const mono = JetBrains_Mono({ variable: "--font-jetbrains", subsets: ["latin"] });
const serif = Instrument_Serif({ variable: "--font-instrument", subsets: ["latin"], weight: "400", style: ["normal", "italic"] });

export const metadata: Metadata = {
  title: "Chandan · Full Stack Developer",
  description:
    "Chandan is a freelance Full Stack Developer with 5+ years of experience in React, Next.js, Node.js, Laravel and WordPress. Premium websites and web apps at honest prices.",
  openGraph: {
    title: "Chandan · Full Stack Developer",
    description: "Premium websites and web apps at honest prices.",
    images: ["/img/chandan.png"],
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
        <LampCord />
        <Cursor />
      </body>
    </html>
  );
}
