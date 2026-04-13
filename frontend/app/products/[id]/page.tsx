import type { Metadata } from 'next';
import ProductDetailClient from './ProductDetailClient';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://jm.somaiyagroup.com';
const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';
const MEDIA_BASE = API_URL.replace('/api', '');

async function getProduct(id: string) {
  try {
    const res = await fetch(`${API_URL}/products/${id}`, {
      next: { revalidate: 3600 },
    });
    if (!res.ok) return null;
    const json = await res.json();
    return json.data || null;
  } catch {
    return null;
  }
}

export async function generateMetadata({
  params,
}: {
  params: { id: string };
}): Promise<Metadata> {
  const product = await getProduct(params.id);

  if (!product) {
    return {
      title: 'Used Car for Sale in Gujarat | Jalaram Motors',
      description:
        'Buy quality used cars in Gujarat at best prices. Certified pre-owned vehicles from Jalaram Motors in Anand, Ahmedabad and Vadodara.',
    };
  }

  const priceDisplay = product.discounted_price && product.discounted_price.trim() !== ''
    ? product.discounted_price
    : product.price;
  const priceStr = priceDisplay
    ? ` at ₹${Number(priceDisplay).toLocaleString('en-IN')}`
    : '';

  const title = `${product.title} for Sale in Gujarat | Jalaram Motors`;
  const description = product.short_description
    ? `${product.short_description.slice(0, 140)} — Buy${priceStr} from Jalaram Motors, Gujarat.`
    : `Buy ${product.title}${priceStr} in Gujarat. Certified pre-owned ${
        product.category_name || 'vehicle'
      } with warranty. Available at Jalaram Motors showrooms in Anand, Ahmedabad & Vadodara.`;

  const imageUrl = product.default_media?.file_path
    ? `${MEDIA_BASE}${product.default_media.file_path}`
    : `${SITE_URL}/og-image.jpg`;

  const keywords = [
    product.title,
    `buy ${product.title} Gujarat`,
    `${product.title} price`,
    `used ${product.category_name} Gujarat`,
    `${product.category_name} for sale Gujarat`,
    `second hand ${product.category_name} Anand`,
    `pre-owned ${product.category_name} Ahmedabad`,
    `certified used cars Gujarat`,
    'Jalaram Motors',
    product.dealer_name,
  ]
    .filter(Boolean)
    .join(', ');

  return {
    title,
    description,
    keywords,
    openGraph: {
      type: 'website',
      title,
      description,
      url: `${SITE_URL}/products/${params.id}`,
      siteName: 'Jalaram Motors',
      locale: 'en_IN',
      images: [{ url: imageUrl, width: 1200, height: 630, alt: product.title }],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [imageUrl],
    },
    alternates: {
      canonical: `${SITE_URL}/products/${params.id}`,
    },
  };
}

export default async function ProductPage({
  params,
}: {
  params: { id: string };
}) {
  // Fetch for structured data — Next.js deduplicates against the same
  // fetch made in generateMetadata above (same URL + revalidate value).
  const product = await getProduct(params.id);

  const carSchema = product
    ? {
        '@context': 'https://schema.org',
        '@type': 'Car',
        name: product.title,
        description:
          product.short_description ||
          `${product.title} certified pre-owned car for sale in Gujarat`,
        vehicleCondition: 'https://schema.org/UsedCondition',
        ...(product.default_media?.file_path
          ? { image: `${MEDIA_BASE}${product.default_media.file_path}` }
          : {}),
        url: `${SITE_URL}/products/${params.id}`,
        ...(product.category_name
          ? { vehicleModelDate: undefined, bodyType: product.category_name }
          : {}),
        ...(product.price
          ? {
              offers: {
                '@type': 'Offer',
                price:
                  product.discounted_price && product.discounted_price.trim() !== ''
                    ? product.discounted_price
                    : product.price,
                priceCurrency: 'INR',
                availability: product.sold
                  ? 'https://schema.org/SoldOut'
                  : 'https://schema.org/InStock',
                url: `${SITE_URL}/products/${params.id}`,
                seller: {
                  '@type': 'AutoDealer',
                  name: 'Jalaram Motors',
                  address: {
                    '@type': 'PostalAddress',
                    addressRegion: 'Gujarat',
                    addressCountry: 'IN',
                  },
                },
              },
            }
          : {}),
      }
    : null;

  return (
    <>
      {carSchema && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(carSchema) }}
        />
      )}
      <ProductDetailClient />
    </>
  );
}
