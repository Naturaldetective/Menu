import type { Metadata } from "next";
import { Source_Serif_4, DM_Sans } from "next/font/google";
import "./globals.css";
import { MenuProvider } from "@/lib/menu-context";

const dmSans = DM_Sans({
  subsets: ["latin"],
  variable: "--font-dm-sans",
});

const sourceSerif = Source_Serif_4({
  subsets: ["latin"],
  variable: "--font-source-serif",
});

export const metadata: Metadata = {
  title: "那氏菜单 · Na Menu",
  description: "那氏菜单 · 菜品展示与管理",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <body className={`${dmSans.variable} ${sourceSerif.variable} font-sans`}>
        <MenuProvider>{children}</MenuProvider>
      </body>
    </html>
  );
}
