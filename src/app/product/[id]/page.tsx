
import { Metadata } from 'next';
import Link from 'next/link';
import { ChevronRight, Home, ShoppingBag } from 'lucide-react';
import { Button } from '@/components/ui/button';

/**
 * @fileOverview صفحة المنتج الديناميكية المخصصة لمحركات البحث (SEO).
 */

type Props = {
  params: { id: string };
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const id = params.id;
  const project_id = "studio-6651111687-1f414";
  
  try {
    const res = await fetch(`https://firestore.googleapis.com/v1/projects/${project_id}/databases/(default)/documents/products/${id}`);
    const data = await res.json();
    
    const name = data.fields?.name_ar?.stringValue || 'منتج مميز';
    const desc = data.fields?.description_ar?.stringValue || 'اكتشفي ألذ الحلويات والأكلات المنزلية من شيف آية';
    const imageUrl = `https://chef-ayo-boutique.vercel.app/api/image/${id}`;

    return {
      title: `${name} | شيف آية`,
      description: desc,
      openGraph: {
        title: name,
        description: desc,
        images: [imageUrl],
        type: 'website',
      },
      twitter: {
        card: 'summary_large_image',
        title: name,
        description: desc,
        images: [imageUrl],
      },
    };
  } catch (e) {
    return { title: 'شيف آية بوتيك' };
  }
}

export default function ProductPage({ params }: Props) {
  // هذه الصفحة تعمل كبوابة SEO، وتعيد توجيه المستخدم للرئيسية مع فتح المودال برمجياً إذا لزم الأمر
  // لكننا سنعرض واجهة بسيطة في حال زارها المستخدم مباشرة
  return (
    <div className="flex flex-col items-center justify-center min-h-[80vh] px-6 text-center space-y-6" dir="rtl">
      <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center text-primary">
        <ShoppingBag className="w-10 h-10" />
      </div>
      <div className="space-y-2">
        <h1 className="text-2xl font-black text-foreground">نورتينا يا غالية</h1>
        <p className="text-muted-foreground text-sm font-bold">
          سيتم نقلكِ الآن لمشاهدة تفاصيل الطبق في المنيو الرئيسي...
        </p>
      </div>
      <Link href={`/menu`}>
        <Button className="bg-primary hover:bg-accent text-white h-14 px-10 rounded-md font-black gap-3 shadow-xl">
          <Home className="w-5 h-5" />
          العودة للمتجر
        </Button>
      </Link>
      
      {/* توجيه تلقائي بسيط */}
      <script dangerouslySetInnerHTML={{
        __html: `setTimeout(() => { window.location.href = '/menu'; }, 3000);`
      }} />
    </div>
  );
}
