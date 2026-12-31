import type { Metadata } from "next";
import { Architects_Daughter, Barlow } from "next/font/google";
import { profile } from "@/content/profile";
import "./globals.css";

const hand = Architects_Daughter({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-hand",
  display: "swap",
});

const body = Barlow({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-body",
  display: "swap",
});

export const metadata: Metadata = {
  title: profile.pageTitle,
  description: profile.description,
  openGraph: { title: profile.pageTitle, description: profile.description, type: "website" },
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    // the script adds a class React didn't render, hence suppressHydrationWarning
    <html lang="en" className={`${hand.variable} ${body.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: 'document.documentElement.classList.add("js")' }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
