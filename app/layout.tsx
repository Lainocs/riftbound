import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const description = "Suivi de collection de cartes Riftbound : cartes possédées, manquantes et progression par set.";

export const metadata: Metadata = {
  metadataBase: new URL("https://riftbound.lainocs.fr"),
  title: "Riftbound Collection",
  description,
  alternates: { canonical: "/" },
  openGraph: { type: "website", url: "/", siteName: "Riftbound Collection", locale: "fr_FR", title: "Riftbound Collection", description },
  twitter: { card: "summary_large_image", title: "Riftbound Collection", description },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="fr"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
