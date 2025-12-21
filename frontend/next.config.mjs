/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'http',
        hostname: 'localhost',
        port: '3001',
        pathname: '/media/**',
      },
      {
        protocol: 'http',
        hostname: '**', // Allow all hostnames for development (network access)
        port: '3001',
        pathname: '/media/**',
      },
    ],
  },
};

export default nextConfig;
