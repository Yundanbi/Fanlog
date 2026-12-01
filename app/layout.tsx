import type { Metadata } from "next";
import { Unbounded, Noto_Sans_KR } from "next/font/google";
import "./globals.css";

const unbounded = Unbounded({
  subsets: ["latin"],
  weight: ["500", "700", "900"],
  variable: "--font-unbounded",
});

const notoSansKR = Noto_Sans_KR({
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  variable: "--font-noto",
});

export const metadata: Metadata = {
  title: "Fanlog — LCK 직관일기",
  description: "나의 LCK 직관 기록을 모아보세요",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ko" className={`${unbounded.variable} ${notoSansKR.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col font-noto">{children}</body>
    </html>
  );
}
