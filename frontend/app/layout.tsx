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

// Optimized metadata for SEO - Gujarat, Used Cars focus
export const metadata: Metadata = {
  title: "Buy Used Cars in Gujarat | Certified Pre-Owned Vehicles | Best Deals on Resale Cars",
  description: "Discover the best used cars in Gujarat with warranty & quality assurance. Browse certified pre-owned vehicles, resale cars at unbeatable prices. Trusted dealer in Anand, Ahmedabad, Vadodara & across Gujarat.",
  keywords: "used cars Gujarat, used cars in Gujarat, buy used cars Gujarat, certified pre-owned cars Gujarat, used cars Anand, used cars Ahmedabad, used cars Vadodara, pre-owned vehicles Gujarat, resale cars Gujarat, second hand cars Gujarat, quality used cars, affordable used cars, car dealer Gujarat, certified cars Gujarat",
  authors: [{ name: "Jalaram Motors Gujarat" }],
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: "https://www.yoursite.com",
    siteName: "Gujarat's Premier Used Car Dealer",
    title: "Buy Used Cars in Gujarat | Certified Pre-Owned Vehicles",
    description: "Gujarat's most trusted used car dealer. Browse quality pre-owned vehicles with warranty in Anand, Ahmedabad, Vadodara. Best prices on certified used cars.",
    images: [
      {
        url: "/og-image.jpg",
        width: 1200,
        height: 630,
        alt: "Used Cars in Gujarat",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Buy Used Cars in Gujarat | Certified Pre-Owned Vehicles",
    description: "Gujarat's most trusted used car dealer. Browse quality pre-owned vehicles with warranty.",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  alternates: {
    canonical: "https://www.yoursite.com",
  },
  icons: {
    icon: [
      { url: '/icon.svg', type: 'image/svg+xml' },
      { url: '/favicon.ico' },
    ],
  },
  verification: {
    google: "your-google-verification-code",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en-IN">
      <head>
        <meta name="geo.region" content="IN-GJ" />
        <meta name="geo.placename" content="Gujarat" />
        <link rel="canonical" href="https://www.yoursite.com" />
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <ClientLayout>{children}</ClientLayout>
      </body>
    </html>
  );
}
