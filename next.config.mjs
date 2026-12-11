/** @type {import('next').NextConfig} */
const nextConfig = {
  optimizeFonts: false,
  // Compress responses
  compress: true,
  // Optimize images aggressively
  images: {
    formats: ['image/avif', 'image/webp'],
    deviceSizes: [375, 640, 750, 1080, 1200, 1920],
    imageSizes: [16, 32, 48, 64, 96, 128, 256],
    minimumCacheTTL: 604800, // 7 days
    remotePatterns: [
      { protocol: 'https', hostname: 'images.unsplash.com' },
      { protocol: 'https', hostname: 'videos.pexels.com' },
      { protocol: 'https', hostname: '*.public.blob.vercel-storage.com' },
    ],
  },
  // Minimize JS output
  experimental: {
    optimizeCss: false, // keep off to avoid critters dependency issues
    scrollRestoration: true,
  },
  // Security headers
  async headers() {
    return [{
      // Imágenes del sitio: el navegador las guarda 7 días en vez de volver a pedirlas en cada visita
      source: '/images/:path*',
      headers: [{ key: 'Cache-Control', value: 'public, max-age=604800, stale-while-revalidate=2592000' }],
    }, {
      source: '/(.*)',
      headers: [
        { key: 'X-Content-Type-Options', value: 'nosniff' },
        { key: 'X-Frame-Options', value: 'DENY' },
        { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
      ],
    }];
  },
};
export default nextConfig;
