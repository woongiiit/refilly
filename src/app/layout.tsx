import type { Metadata, Viewport } from "next";
import { IBM_Plex_Sans_KR } from "next/font/google";
import "./globals.css";
import { RefillyProvider } from "@/store/RefillyContext";
import { MobileShell } from "@/components/layout/MobileShell";

const ibmPlexSansKr = IBM_Plex_Sans_KR({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-ibm-plex-sans-kr",
  display: "swap",
});

export const metadata: Metadata = {
  title: "리필리 · 생필품 자동 구매 에이전트",
  description:
    "생필품 소비 주기를 학습하고 떨어지기 전 최저가 비교·대체품 추천으로 가사 인지 노동을 줄여주는 리필리",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "리필리",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  themeColor: "#1E7A50",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko" className={ibmPlexSansKr.variable}>
      <body>
        <RefillyProvider>
          <MobileShell>{children}</MobileShell>
        </RefillyProvider>
      </body>
    </html>
  );
}
