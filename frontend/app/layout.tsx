import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import ClientLayout from "@/components/ClientLayout";

const geistSans = localFont({
  src: "./fonts/GeistVF.woff",
  variable: "--font-geist-sans",
  weight: "100 900",
});
const geistMono = localFont({
  src: "./fonts/GeistMonoVF.woff",
  variable: "--font-geist-mono",
  weight: "100 900",
});

// This will be overridden by dynamic metadata in page components
export const metadata: Metadata = {
  title: "Car Dealer - Best Second Hand Cars in Gujarat",
  description: "Find the best deals on second hand cars in Gujarat, Anand. Trusted car dealer with quality pre-owned vehicles. Best prices, certified cars, and excellent service.",
  keywords: "second hand car dealer Gujarat, used cars Anand, car reseller Gujarat, best car deals, pre-owned cars, certified used cars, car dealer near me, affordable cars Gujarat",
  openGraph: {
    type: "website",
    locale: "en_IN",
    siteName: "Car Dealer Gujarat",
  },
  icons: {
    icon: [
      { url: '/icon.svg', type: 'image/svg+xml' },
      { url: '/favicon.ico' },
    ],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <ClientLayout>{children}</ClientLayout>
      </body>
    </html>
  );
}
