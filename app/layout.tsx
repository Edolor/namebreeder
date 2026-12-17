import type { Metadata, Viewport } from "next";
import { SITE, siteUrl } from "@/lib/site";
import { Inter, Inter_Tight } from "next/font/google";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: { default: SITE.title, template: `%s · ${SITE.name}` },
  description: SITE.description,
  applicationName: SITE.name,
  authors: [{ name: SITE.author }],
  creator: SITE.author,
  keywords: ["name generator", "startup name ideas", "brand name", "domain name finder", "business name", "product naming", "etymology"],
  alternates: { canonical: "/" },
  openGraph: { type: "website", siteName: SITE.name, title: SITE.title, description: SITE.description, url: "/", locale: "en_US" },
  twitter: { card: "summary_large_image", title: SITE.title, description: SITE.description },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = { themeColor: "#f7f7f8" };

const inter = Inter({ variable: "--font-sans", display: "swap", subsets: ["latin"] });
const interTight = Inter_Tight({ variable: "--font-display", display: "swap", subsets: ["latin"] });

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${inter.variable} ${interTight.variable} font-sans antialiased`}>
        {children}
      </body>
    </html>
  );
}
