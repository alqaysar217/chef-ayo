
/**
 * @fileOverview أداة ضغط الصور المتقدمة لتقليل الحجم بشكل كبير مع الحفاظ على الجودة والشفافية.
 */

export function compressImageFile(
  file: File,
  maxSize: number = 800,
  quality: number = 0.7
): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onerror = () => reject(new Error('Failed to read image file'));
    reader.onload = (event) => {
      const img = new Image();
      img.onerror = () => reject(new Error('Failed to load image'));
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let width = img.width;
        let height = img.height;

        // الحفاظ على النسبة والتناسب مع تحديد الحد الأقصى
        if (width > height) {
          if (width > maxSize) {
            height *= maxSize / width;
            width = maxSize;
          }
        } else {
          if (height > maxSize) {
            width *= maxSize / height;
            height = maxSize;
          }
        }

        canvas.width = width;
        canvas.height = height;
        
        const ctx = canvas.getContext('2d', { alpha: true });
        
        if (ctx) {
          ctx.clearRect(0, 0, width, height);
          ctx.drawImage(img, 0, 0, width, height);
          
          // استخدام WebP دائماً لأنه الأخف وزناً ويدعم الشفافية
          // إذا كان المتصفح لا يدعم WebP سيعود تلقائياً لـ PNG
          const dataUrl = canvas.toDataURL('image/webp', quality);
          
          // إذا كان الحجم لا يزال ضخماً (أكثر من 200 كيلوبايت للصورة الواحدة)، نقوم بتقليل الجودة أكثر
          if (dataUrl.length > 250000) {
             resolve(canvas.toDataURL('image/webp', quality * 0.7));
          } else {
             resolve(dataUrl);
          }
        } else {
          reject(new Error('Could not get canvas context'));
        }
      };
      img.src = event.target?.result as string;
    };

    reader.readAsDataURL(file);
  });
}
