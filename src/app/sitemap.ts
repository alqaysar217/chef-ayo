
import { MetadataRoute } from 'next';

/**
 * @fileOverview توليد خريطة الموقع تلقائياً لمحركات البحث (SEO).
 */

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = 'https://chef-ayo-boutique.vercel.app';
  const project_id = "studio-6651111687-1f414";

  // جلب المنتجات للأرشفة
  let products: any[] = [];
  try {
    const res = await fetch(`https://firestore.googleapis.com/v1/projects/${project_id}/databases/(default)/documents/products`);
    const data = await res.json();
    products = data.documents || [];
  } catch (e) {
    console.error("Sitemap product fetch failed");
  }

  const productEntries = products.map((doc: any) => {
    const id = doc.name.split('/').pop();
    return {
      url: `${baseUrl}/product/${id}`,
      lastModified: new Date(),
      changeFrequency: 'weekly' as const,
      priority: 0.8,
    };
  });

  return [
    {
      url: baseUrl,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 1,
    },
    {
      url: `${baseUrl}/menu`,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 0.9,
    },
    {
      url: `${baseUrl}/reviews`,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 0.7,
    },
    {
      url: `${baseUrl}/about`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.5,
    },
    ...productEntries,
  ];
}
