/**
 * @fileOverview أدوات معالجة وتنظيف النصوص لردود الذكاء الاصطناعي بشكل احترافي.
 */

export const cleanAIResponse = (text: string): string => {
  if (!text) return '';
  let cleaned = text;

  // 1. إزالة كتل التفكير والوسوم البرمجية
  cleaned = cleaned.replace(/<(think|reasoning)>[\s\S]*?<\/\1>/gi, '');
  cleaned = cleaned.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '');

  // 2. فك ترميز الكيانات النصية
  cleaned = cleaned.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'");

  // 3. تنظيف المسافات والأسطر الفارغة الزائدة مع الحفاظ على هيكل الجداول
  cleaned = cleaned.replace(/\n{3,}/g, '\n\n').trim();

  return cleaned;
};

/**
 * تطبيق قاعدة الإيموجي الصارمة: 😊🤍 معاً لمرة واحدة فقط في النهاية
 */
export const applyStrictEmojiRule = (text: string): string => {
  if (!text) return '';
  
  // إزالة كافة الإيموجيات الموجودة أولاً (اختياري حسب الرغبة في الصرامة)
  const emojiRegex = /[\u{1F300}-\u{1F9FF}\u{2600}-\u{26FF}]/gu;
  let result = text.replace(emojiRegex, '').trim();
  
  // التأكد من وجود الزوج في النهاية
  if (!result.endsWith('😊🤍')) {
    result += ' 😊🤍';
  }
  
  return result;
};
