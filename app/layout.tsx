import type { Metadata, Viewport } from "next";
import { Public_Sans, Sorts_Mill_Goudy } from "next/font/google";
import "./globals.css";

const goudy = Sorts_Mill_Goudy({ weight: "400", subsets: ["latin"], variable: "--font-goudy", display: "swap" });
const publicSans = Public_Sans({ subsets: ["latin"], variable: "--font-public", display: "swap" });

export const metadata: Metadata = {
  title: "The Leaf Indies Jimbaran | Private Pool Villas in Bali",
  description:
    "40 private pool villas and 10 deluxe rooms in a Jimbaran garden, 20 minutes from Bali airport. Book direct with The Leaf Indies Jimbaran.",
  metadataBase: new URL(process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:4187"),
  openGraph: {
    title: "The Leaf Indies Jimbaran",
    description: "Private pool villas in Jimbaran, Bali.",
    images: ["/img/hero.webp"],
  },
};

export const viewport: Viewport = { themeColor: "#ffffff", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${goudy.variable} ${publicSans.variable}`}>
      <body>
        <noscript><style>{".intro{display:none}"}</style></noscript>
        {children}
      </body>
    </html>
  );
}
