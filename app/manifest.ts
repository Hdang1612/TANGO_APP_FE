import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Tango - Học tiếng Nhật',
    short_name: 'Tango',
    description: 'Học từ vựng, Hán tự và ngữ pháp tiếng Nhật',
    lang: 'vi',
    start_url: '/',
    display: 'standalone',
    background_color: '#fff3f6',
    theme_color: '#ffffff',
    icons: [
      { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
      {
        src: '/icons/maskable-512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'maskable',
      },
    ],
  };
}
