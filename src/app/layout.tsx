import type { Metadata } from "next";
import {
  Crimson_Pro,
  Geist,
  Geist_Mono,
  Noto_Serif_Display,
} from "next/font/google";
import "./globals.css";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { CartHydrator } from "@/components/cart/cart-hydrator";
import { CartFab } from "@/components/cart/cart-fab";
import { CartDrawer } from "@/components/cart/cart-drawer";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const crimsonPro = Crimson_Pro({
  variable: "--font-crimson-pro",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

const notoSerifDisplay = Noto_Serif_Display({
  variable: "--font-noto-display",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

export const metadata: Metadata = {
  title: "Floor and Design",
  description:
    "Carreaux de ciment artisanaux fabriqués en Algérie — un lien entre tradition et modernité.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="fr"
      className={`${geistSans.variable} ${geistMono.variable} ${crimsonPro.variable} ${notoSerifDisplay.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-cream text-ink">
        <SiteHeader />
        <div className="flex-1">{children}</div>
        <SiteFooter />
        <CartHydrator />
        <CartDrawer />
        <CartFab />
      </body>
    </html>
  );
}
