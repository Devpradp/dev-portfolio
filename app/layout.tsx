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
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${hand.variable} ${body.variable}`}>
      <body>{children}</body>
    </html>
  );
}
