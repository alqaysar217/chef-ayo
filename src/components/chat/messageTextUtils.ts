/**
 * @fileOverview أدوات معالجة وتنظيف النصوص لردود الذكاء الاصطناعي بشكل احترافي.
 */

export const cleanAIResponse = (text: string): string => {
  if (!text) return '';
  let cleaned = text;

  // 1. إزالة كتل التفكير والوسوم البرمجية
  cleaned = cleaned.replace(/<(think|reasoning)>[\s\S]*?<\/\1>/gi, '');
  cleaned = cleaned.replace(/<[^>]*>?/gm, '');

  // 2. فك ترميز الكيانات النصية
  cleaned = cleaned.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'");

  // 3. إزالة رموز الماركدون الخام (Bold, Italic, Titles, Dividers)
  // تم تعديلها لتجنب إزالة الخط العريض الذي يضعه النموذج يدوياً إذا رغبنا مستقبلاً
  cleaned = cleaned.replace(/[#*~`_=]{2,}/g, ' ');
  
  // 4. فك الجداول المكسورة وتحويلها لنص عادي
  cleaned = cleaned.replace(/\|/g, ' ').replace(/-{3,}/g, '\n');

  // 5. تنظيف المسافات والأسطر الفارغة الزائدة
  cleaned = cleaned.replace(/\n{3,}/g, '\n\n').trim();

  return cleaned;
};

/**
 * تطبيق قاعدة الإيموجي الصارمة: 😊🤍 معاً لمرة واحدة فقط
 */
export const applyStrictEmojiRule = (text: string): string => {
  if (!text) return '';
  
  // إزالة كافة الإيموجيات الموجودة
  const emojiRegex = /[\u{1F300}-\u{1F9FF}\u{2600}-\u{26FF}]/gu;
  let result = text.replace(emojiRegex, '').trim();
  
  // إضافة الزوج المسموح به في نهاية الرسالة إذا ورد أي إيموجي في النص الأصلي
  // أو إذا كان النص يحتوي على عبارات ترحيبية
  const isFriendly = text.includes('😊') || text.includes('🤍') || text.includes('هلا') || text.includes('عيوني');
  
  if (isFriendly) {
    result += ' 😊🤍';
  }
  
  return result;
};
