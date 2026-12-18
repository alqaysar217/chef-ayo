/**
 * @fileOverview أداة ضغط الصور المشتركة لتقليل حجم البيانات مع الحفاظ على الشفافية (Transparency).
 */

export function compressImageFile(
  file: File,
  maxSize: number = 400,
  quality: number = 0.8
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
        const ctx = canvas.getContext('2d');
        
        if (ctx) {
          // التأكد من مسح الكانفاس ليكون شفافاً تماماً قبل الرسم
          ctx.clearRect(0, 0, width, height);
          ctx.drawImage(img, 0, 0, width, height);
          
          // استخدام WebP لأنه يدعم الشفافية وبحجم أقل، أو PNG كبديل
          const mimeType = file.type === 'image/png' ? 'image/png' : 'image/webp';
          resolve(canvas.toDataURL(mimeType, quality));
        } else {
          reject(new Error('Could not get canvas context'));
        }
      };
      img.src = event.target?.result as string;
    };

    reader.readAsDataURL(file);
  });
}
