import type { Metadata } from 'next';
import ContactClient from './ContactClient';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://jm.somaiyagroup.com';

export const metadata: Metadata = {
  title: 'Contact Us | Jalaram Motors — Used Car Dealer in Gujarat',
  description:
    'Contact Jalaram Motors, Gujarat\'s trusted pre-owned car dealer. Find our showrooms in Anand, Ahmedabad, Vadodara and across Gujarat. Call or email us today.',
  keywords:
    'contact Jalaram Motors, used car dealer contact Gujarat, car dealer Anand phone, car dealer Ahmedabad contact, pre-owned car dealer Vadodara, second hand car dealer Gujarat contact',
  openGraph: {
    type: 'website',
    title: 'Contact Jalaram Motors | Used Car Dealer Gujarat',
    description:
      'Reach Jalaram Motors at our showrooms in Anand, Ahmedabad and Vadodara. Gujarat\'s trusted pre-owned car dealer — call, email, or visit us.',
    url: `${SITE_URL}/contact`,
    siteName: 'Jalaram Motors',
    locale: 'en_IN',
  },
  alternates: {
    canonical: `${SITE_URL}/contact`,
  },
};

export default function ContactPage() {
  return <ContactClient />;
}
