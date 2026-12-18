/**
 * @fileOverview أداة ضغط الصور المشتركة لتقليل حجم البيانات مع الحفاظ الكامل على الشفافية (Transparency).
 */

export function compressImageFile(
  file: File,
  maxSize: number = 600,
  quality: number = 0.9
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
          // التأكد من أن الكانفاس شفاف تماماً قبل البدء
          ctx.clearRect(0, 0, width, height);
          ctx.drawImage(img, 0, 0, width, height);
          
          // الكشف عن الشفافية: إذا كانت الصورة PNG أو WebP نحافظ على الشفافية المطلقة
          const isTransparentSource = file.type === 'image/png' || file.type === 'image/webp' || file.name.toLowerCase().endsWith('.png');
          
          if (isTransparentSource) {
            // استخدام PNG دائماً للمحافظة على الشفافية بنسبة 100%
            resolve(canvas.toDataURL('image/png'));
          } else {
            // استخدام WebP للصور الأخرى لتقليل الحجم
            resolve(canvas.toDataURL('image/webp', quality));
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
