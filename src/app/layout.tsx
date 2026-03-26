import type { Metadata } from "next";
import { Cairo } from "next/font/google";
import "./globals.css";
import { ClientSideReset } from "@/components/ClientSideReset";
import { ThemeProvider } from "@/components/theme-provider";

const cairo = Cairo({ subsets: ["arabic"] });

export const metadata: Metadata = {
  title: "محفظتي اليمنية",
  description: "إدارة المصاريف الشخصية بالريال اليمني",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ar" dir="rtl" suppressHydrationWarning>
      <body className={`${cairo.className} gradient-bg min-h-screen`}>
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
          <ClientSideReset />
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
