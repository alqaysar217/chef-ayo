
import { Metadata } from 'next';
import Link from 'next/link';
import { Home, ShoppingBag } from 'lucide-react';
import { Button } from '@/components/ui/button';

/**
 * @fileOverview صفحة المنتج الديناميكية المخصصة لمحركات البحث (SEO) مع البيانات المهيكلة.
 */

type Props = {
  params: { id: string };
};

async function getProduct(id: string) {
  const project_id = "studio-6651111687-1f414";
  const res = await fetch(`https://firestore.googleapis.com/v1/projects/${project_id}/databases/(default)/documents/products/${id}`, { next: { revalidate: 3600 } });
  if (!res.ok) return null;
  return res.json();
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const data = await getProduct(params.id);
  if (!data) return { title: 'منتج غير موجود | شيف آية' };

  const name = data.fields?.name_ar?.stringValue || 'منتج مميز';
  const desc = data.fields?.description_ar?.stringValue || 'اكتشفي ألذ الحلويات والأكلات المنزلية من شيف آية';
  const imageUrl = `https://chef-ayo-boutique.vercel.app/api/image/${params.id}`;

  return {
    title: `${name} | شيف آية بوتيك`,
    description: desc,
    openGraph: {
      title: name,
      description: desc,
      images: [{ url: imageUrl, width: 800, height: 600 }],
      type: 'website',
      url: `https://chef-ayo-boutique.vercel.app/product/${params.id}`,
    },
    twitter: {
      card: 'summary_large_image',
      title: name,
      description: desc,
      images: [imageUrl],
    },
  };
}

export default async function ProductPage({ params }: Props) {
  const data = await getProduct(params.id);
  const name = data?.fields?.name_ar?.stringValue || 'منتج مميز';
  const price = data?.fields?.price?.doubleValue || data?.fields?.price?.integerValue || 0;
  const imageUrl = `https://chef-ayo-boutique.vercel.app/api/image/${params.id}`;

  // Schema.org JSON-LD for Google Rich Results
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: name,
    image: imageUrl,
    description: data?.fields?.description_ar?.stringValue,
    offers: {
      '@type': 'Offer',
      price: price,
      priceCurrency: 'IQD',
      availability: 'https://schema.org/InStock',
    },
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-[80vh] px-6 text-center space-y-6 bg-background" dir="rtl">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center text-primary animate-pulse">
        <ShoppingBag className="w-10 h-10" />
      </div>
      <div className="space-y-2">
        <h1 className="text-2xl font-black text-foreground">{name}</h1>
        <p className="text-muted-foreground text-sm font-bold">
          نورتينا يا غالية.. جاري تحويلكِ لمشاهدة التفاصيل الكاملة والطلب...
        </p>
      </div>
      <Link href="/menu">
        <Button className="bg-primary hover:bg-accent text-white h-14 px-10 rounded-md font-black gap-3 shadow-xl active:scale-95 transition-all">
          <Home className="w-5 h-5" />
          العودة للمتجر الرئيسي
        </Button>
      </Link>
      
      <script dangerouslySetInnerHTML={{
        __html: `setTimeout(() => { window.location.href = '/menu'; }, 2000);`
      }} />
    </div>
  );
}
