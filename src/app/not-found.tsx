
import Link from 'next/link';
import { Home, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[80vh] px-6 text-center space-y-8 font-tajawal" dir="rtl">
      <div className="relative">
        <div className="w-24 h-24 bg-primary/5 rounded-full flex items-center justify-center text-primary/30">
          <AlertCircle className="w-14 h-14" />
        </div>
        <div className="absolute -top-2 -right-2 bg-primary text-white text-[10px] font-black px-2 py-1 rounded-md shadow-lg rotate-12">
          404 Error
        </div>
      </div>
      
      <div className="space-y-3">
        <h1 className="text-2xl font-black text-foreground tracking-tight">عذراً يا غالية.. العنوان خطأ</h1>
        <div className="h-1 w-12 bg-primary/20 mx-auto rounded-full" />
        <p className="text-muted-foreground text-[12px] font-medium leading-relaxed max-w-[280px] mx-auto">
          الصفحة اللي تبحثين عنها ممكن تم تغيير مكانها أو حذفها، نورتينا ونرجو منكِ العودة للرئيسية.
        </p>
      </div>

      <Link href="/">
        <Button size="lg" className="rounded-xl bg-primary hover:bg-accent text-white h-14 font-black px-12 shadow-xl shadow-primary/20 active:scale-95 transition-all gap-3">
          <Home className="w-5 h-5" />
          <span>العودة للرئيسية</span>
        </Button>
      </Link>
    </div>
  );
}
