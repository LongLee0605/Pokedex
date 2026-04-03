import type { Metadata, Viewport } from "next";
import { Outfit, JetBrains_Mono } from "next/font/google";
import { StoreProvider } from "@/store/StoreProvider";
import { SiteHeader } from "@/components/organisms/SiteHeader";
import { getPokemonIndex } from "@/lib/server/get-pokemon-index";
import "./globals.css";

export const revalidate = 3600;

const outfit = Outfit({
  subsets: ["latin"],
  variable: "--font-geist-sans",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-geist-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Pokedex - Browse Pokemon with PokeAPI",
    template: "%s | Pokedex",
  },
  description:
    "Pokemon search, type filters, favorites, stats, abilities, and evolution. Data from PokeAPI v2.",
  icons: {
    icon: [{ url: "/icon.svg", type: "image/svg+xml" }],
  },
};

export const viewport: Viewport = {
  themeColor: "#09090b",
  width: "device-width",
  initialScale: 1,
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const index = await getPokemonIndex();

  const fontVars = [outfit.variable, jetbrainsMono.variable].join(" ");

  return (
    <html lang="en" className={fontVars}>
      <body className="font-sans">
        <StoreProvider initialCatalog={index ?? undefined}>
          <SiteHeader />
          <main>{children}</main>
        </StoreProvider>
      </body>
    </html>
  );
}
