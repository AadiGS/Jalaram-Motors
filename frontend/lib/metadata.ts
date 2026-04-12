import { Metadata } from 'next';
import axios from 'axios';
import { getApiUrl, getBaseUrl } from '@/lib/api';

export async function generateSEOMetadata(): Promise<Metadata> {
  try {
    const [settingsRes, dealersRes] = await Promise.all([
      axios.get(`${getApiUrl()}/settings`),
      axios.get(`${getApiUrl()}/dealers/public`),
    ]);

    const settings = settingsRes.data.data;
    const dealers = dealersRes.data.data || [];
    
    const siteName = settings?.site_name || 'Car Dealer Gujarat';
    const cities = dealers.filter((d: any) => d.active).map((d: any) => d.city).join(', ');
    
    const title = `${siteName} - Best Second Hand Cars in Gujarat | ${cities}`;
    const description = `Find the best deals on second hand cars at ${siteName}. Trusted car dealer in ${cities}. Quality pre-owned vehicles, certified cars, best prices & excellent service. Visit our showroom today!`;
    
    const keywords = [
      // Location-based
      'second hand car dealer Gujarat',
      'used cars Anand',
      'pre-owned cars Gujarat',
      'car dealer in Anand',
      `car dealer ${cities}`,
      
      // Generic
      'second hand car',
      'used car dealer',
      'car reseller',
      'best car deals',
      'affordable cars',
      'certified used cars',
      'quality pre-owned vehicles',
      'trusted car dealer',
      'car showroom Gujarat',
      'buy used cars',
      'sell used cars',
      
      // Brand specific (can be customized)
      'Maruti second hand',
      'Hyundai used cars',
      'Honda pre-owned',
      'Tata used cars',
      
      // Service related
      'car dealer near me',
      'best car dealer Gujarat',
      'reliable car dealer',
      'car finance Gujarat',
      'car exchange Gujarat'
    ].join(', ');

    return {
      title,
      description,
      keywords,
      openGraph: {
        title,
        description,
        type: 'website',
        locale: 'en_IN',
        siteName,
        images: settings?.company_logo_url 
          ? [`${getBaseUrl()}${settings.company_logo_url}`]
          : [],
      },
      twitter: {
        card: 'summary_large_image',
        title,
        description,
        images: settings?.company_logo_url 
          ? [`${getBaseUrl()}${settings.company_logo_url}`]
          : [],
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
        canonical: process.env.NEXT_PUBLIC_SITE_URL || 'https://www.jalarammotors.com',
      },
    };
  } catch (error) {
    console.error('Failed to generate SEO metadata:', error);
    return {
      title: 'Best Second Hand Car Dealer in Gujarat',
      description: 'Find quality pre-owned cars at best prices. Trusted car dealer in Gujarat with excellent service.',
    };
  }
}

