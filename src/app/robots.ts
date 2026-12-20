
import { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: ['/admin/', '/api/test-openrouter'],
    },
    sitemap: 'https://chef-ayo-boutique.vercel.app/sitemap.xml',
  };
}
