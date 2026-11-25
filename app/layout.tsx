import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { LanguageProvider } from "./components/LanguageProvider";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import MotionProvider from "./components/MotionProvider";
import ScrollReveals from "./components/ScrollReveals";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { Analytics } from "@vercel/analytics/react";
import { getServerGroupPresentation } from "./shared/serverGroup.mjs";

const group = getServerGroupPresentation();
const inter = localFont({ src: '../public/fonts/Inter-Variable.ttf', variable: '--font-inter', weight: '100 900', display: 'swap' });
const geistMono = localFont({ src: '../public/fonts/GeistMono-Variable.ttf', variable: '--font-geist-mono', weight: '100 900', display: 'swap', preload: false });
export const metadata: Metadata = {
  title: {
    default: "Stime Networks / StimeMC — Minecraft Server Group",
    template: "%s | StimeMC",
  },
  description: group.hasActive ? group.descriptionKo : "여러 독립 마인크래프트 서버를 운영하는 StimeMC 서버 그룹. Stime Legacy와 독립 브랜드 산하 서버를 하나의 네트워크 아래 연결합니다.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#041414",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko" className={`${inter.variable} ${geistMono.variable}`} suppressHydrationWarning>
      <body suppressHydrationWarning>

        <LanguageProvider>
          <MotionProvider>
            <a href="#site-content" className="skipLink" data-menu-background>본문으로 건너뛰기 / Skip to content</a>
            <Navbar />
            <div id="site-content" className="siteContent" tabIndex={-1} data-menu-background>{children}</div>
            <Footer />
            <ScrollReveals />
          </MotionProvider>
          <SpeedInsights />
          <Analytics />
        </LanguageProvider>
      </body>
    </html>
  );
}
