import type { Metadata, Viewport } from "next";
import {
  Anton,
  Bowlby_One,
  Caveat,
  Cormorant_Garamond,
  Courier_Prime,
  Fraunces,
  JetBrains_Mono,
  Noto_Serif_SC,
  Outfit,
  Playfair_Display,
  Unbounded,
} from "next/font/google";
import SmoothScroll from "@/components/ui/SmoothScroll";
import Cursor from "@/components/ui/Cursor";
import Header from "@/components/ui/Header";
import { TransitionProvider } from "@/components/ui/Transition";
import "./globals.css";
import "@/styles/home.css";
import "@/styles/scenes.css";
import "@/styles/pages.css";
import "@/styles/career.css";
import "@/styles/exploration.css";
import "@/styles/arts.css";
import "@/styles/health.css";
import "@/styles/athletics.css";
import "@/styles/friends.css";
import "@/styles/family.css";

// Home: clean geometric sans.
const outfit = Outfit({ subsets: ["latin"], variable: "--f-outfit", display: "swap" });
// One typeface per pillar. Not preloaded: they load as their type appears.
const fraunces = Fraunces({ subsets: ["latin"], variable: "--f-health", axes: ["SOFT", "opsz"], style: ["normal", "italic"], preload: false });
const cormorant = Cormorant_Garamond({ subsets: ["latin"], weight: ["400", "500", "600"], style: ["normal", "italic"], variable: "--f-family", preload: false });
const notoSC = Noto_Serif_SC({ weight: ["400", "700"], variable: "--f-hanzi", preload: false });
const bowlby = Bowlby_One({ subsets: ["latin"], weight: "400", variable: "--f-friends", preload: false });
const jetbrains = JetBrains_Mono({ subsets: ["latin"], variable: "--f-career", preload: false });
const playfair = Playfair_Display({ subsets: ["latin"], style: ["normal", "italic"], variable: "--f-arts", preload: false });
const courier = Courier_Prime({ subsets: ["latin"], weight: ["400", "700"], variable: "--f-script", preload: false });
const anton = Anton({ subsets: ["latin"], weight: "400", variable: "--f-athletics", preload: false });
const unbounded = Unbounded({ subsets: ["latin"], variable: "--f-explore", preload: false });
// Handwriting under the exploration polaroids.
const caveat = Caveat({ subsets: ["latin"], weight: ["500", "700"], variable: "--f-hand", preload: false });

const fonts = [outfit, fraunces, cormorant, notoSC, bowlby, jetbrains, playfair, courier, anton, unbounded, caveat]
  .map((f) => f.variable)
  .join(" ");

export const metadata: Metadata = {
  title: "AZ — 7 Pillars",
  description: "Career, family, friends, health, arts, athletics, exploration.",
};

export const viewport: Viewport = {
  themeColor: "#0B0B0C",
};

// Decides before first paint whether the intro plays (once per session,
// never with reduced motion), so the CSS intro can start immediately.
const introFlag = `try{var d=document.documentElement,r=matchMedia('(prefers-reduced-motion: reduce)').matches;d.dataset.intro=(r||sessionStorage.getItem('az-intro'))?'done':'play'}catch(e){document.documentElement.dataset.intro='done'}`;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={fonts} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: introFlag }} />
      </head>
      <body>
        <TransitionProvider>
          <SmoothScroll />
          <Header />
          {children}
        </TransitionProvider>
        <Cursor />
        <div className="grain" aria-hidden />
      </body>
    </html>
  );
}
