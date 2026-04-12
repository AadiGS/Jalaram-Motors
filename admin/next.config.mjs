/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      // Local development
      {
        protocol: 'http',
        hostname: 'localhost',
        port: '3001',
        pathname: '/**',
      },
      {
        protocol: 'http',
        hostname: '**',
        port: '3001',
        pathname: '/**',
      },
      // Production — agentictools.in
      {
        protocol: 'https',
        hostname: 'jm-api.agentictools.in',
        pathname: '/**',
      },
      // Production — somaiyagroup.com
      {
        protocol: 'https',
        hostname: 'jm-api.somaiyagroup.com',
        pathname: '/**',
      },
    ],
  },
};

export default nextConfig;
