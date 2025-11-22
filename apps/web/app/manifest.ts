import { MetadataRoute } from 'next'
 
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Bazario - Your Ultimate Marketplace',
    short_name: 'Bazario',
    description: 'Premium multi-vendor marketplace connecting you with trusted sellers worldwide',
    start_url: '/',
    display: 'standalone',
    background_color: '#ffffff',
    theme_color: '#3B82F6',
    orientation: 'portrait-primary',
    icons: [
      {
        src: '/icon.svg',
        sizes: '32x32',
        type: 'image/svg+xml',
        purpose: 'maskable',
      },
      {
        src: '/apple-icon.svg',
        sizes: '180x180', 
        type: 'image/svg+xml',
        purpose: 'maskable',
      },
    ],
    categories: ['shopping', 'business', 'productivity'],
    lang: 'en-US',
    scope: '/',
  }
}
