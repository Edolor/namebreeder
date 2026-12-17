import type { Metadata } from "next";
import { Inter, Inter_Tight } from "next/font/google";
import "./globals.css";

const defaultUrl = process.env.VERCEL_URL
  ? `https://${process.env.VERCEL_URL}`
  : "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(defaultUrl),
  title: "Namebreeder",
  description: "Breed names together until one is worth keeping.",
};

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
