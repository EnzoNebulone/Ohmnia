import type { Metadata } from "next";
import { Barlow, Barlow_Condensed } from "next/font/google";
import { ProgressProvider } from "@/components/ProgressProvider";
import { Header } from "@/components/Header";
import "./globals.css";

const barlow = Barlow({ subsets: ["latin"], weight: ["400", "500", "600", "700"], variable: "--font-text" });
const condensed = Barlow_Condensed({ subsets: ["latin"], weight: ["600", "700"], variable: "--font-title" });

export const metadata: Metadata = {
  title: "Ohmnia",
  description: "S'entraîner à l'électricité par la pratique, des bases au niveau professionnel.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" className={`${barlow.variable} ${condensed.variable}`}>
      <body>
        <ProgressProvider>
          <Header />
          {children}
        </ProgressProvider>
      </body>
    </html>
  );
}
