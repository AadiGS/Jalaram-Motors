import type { Metadata } from 'next';
import AboutClient from './AboutClient';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://jm.somaiyagroup.com';

export const metadata: Metadata = {
  title: 'About Us | Jalaram Motors — Trusted Used Car Dealer in Gujarat',
  description:
    'Learn about Jalaram Motors, Gujarat\'s trusted pre-owned car dealer serving Anand, Ahmedabad, Vadodara and across Gujarat. Quality certified used cars with warranty and transparent pricing.',
  keywords:
    'about Jalaram Motors, used car dealer Gujarat, trusted car dealer Anand, pre-owned car dealer Ahmedabad, second hand car dealer Vadodara, certified cars Gujarat',
  openGraph: {
    type: 'website',
    title: 'About Jalaram Motors | Used Car Dealer Gujarat',
    description:
      'Gujarat\'s trusted pre-owned car dealer with showrooms in Anand, Ahmedabad and Vadodara. Certified vehicles, transparent pricing, and exceptional service.',
    url: `${SITE_URL}/about`,
    siteName: 'Jalaram Motors',
    locale: 'en_IN',
  },
  alternates: {
    canonical: `${SITE_URL}/about`,
  },
};

export default function AboutPage() {
  return <AboutClient />;
}
