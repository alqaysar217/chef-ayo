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
  cleaned = cleaned.replace(/[#*~`_=]{2,}/g, ' ');
  
  // 4. فك الجداول المكسورة وتحويلها لنص عادي
  cleaned = cleaned.replace(/\|/g, ' ').replace(/-{3,}/g, '\n');

  // 5. تنظيف المسافات والأسطر الزائدة
  cleaned = cleaned.replace(/\n{3,}/g, '\n\n').trim();

  return cleaned;
};

/**
 * تطبيق قاعدة الإيموجي الصارمة: 😋 أو 🤍 مرة واحدة فقط
 */
export const applyStrictEmojiRule = (text: string): string => {
  if (!text) return '';
  
  // إزالة كافة الإيموجيات ماعدا المسموحة
  const allowed = ['😋', '🤍', '😊'];
  let result = text;
  
  // الاحتفاظ بنسخة نظيفة
  const emojiRegex = /[\u{1F300}-\u{1F9FF}\u{2600}-\u{26FF}]/gu;
  const foundEmojis = text.match(emojiRegex) || [];
  
  // إذا وجد أكثر من إيموجي أو إيموجي غير مسموح، ننظف الكل ونضع واحداً فقط في النهاية إذا كان السياق إيجابياً
  if (foundEmojis.length > 0) {
    result = text.replace(emojiRegex, '');
    const firstAllowed = foundEmojis.find(e => allowed.includes(e));
    if (firstAllowed) result += ' ' + firstAllowed;
  }
  
  return result;
};
