/**
 * @fileOverview أدوات معالجة وتنظيف النصوص لردود الذكاء الاصطناعي.
 */

export const cleanAIResponse = (text: string): string => {
  if (!text) return '';
  let cleaned = text;

  // 1. إزالة كتل التفكير والوسوم البرمجية
  cleaned = cleaned.replace(/<(think|reasoning)>[\s\S]*?<\/\1>/gi, '');
  cleaned = cleaned.replace(/<[^>]*>?/gm, '');

  // 2. فك ترميز الكيانات النصية
  cleaned = cleaned.replace(/&amp;/g, '&')
                   .replace(/&quot;/g, '"')
                   .replace(/&#39;/g, "'")
                   .replace(/&lt;/g, '<')
                   .replace(/&gt;/g, '>');

  // 3. تنظيف رموز الماركدون الخام والمكسورة
  cleaned = cleaned.replace(/[#*~`_=]{2,}/g, ' ') // إزالة الرموز المتكررة مثل *** --- ###
                   .replace(/\|[- :]*\|/g, '')     // إزالة فواصل الجداول الماركدون
                   .replace(/^[-*]\s+/gm, '• ');   // توحيد منقطات القوائم

  // 4. تنظيف المسافات والأسطر الزائدة
  cleaned = cleaned.replace(/\n{3,}/g, '\n\n').trim();

  return cleaned;
};

/**
 * فلتر الإيموجيات الصارم
 * يسمح فقط بـ 😊 💛 🌸 🤍 😋
 */
export const applyEmojiStrictFilter = (text: string, preserveAll: boolean = false): string => {
  if (preserveAll) return text;
  
  // الاحتفاظ بالنص العربي والإنجليزي والأرقام وعلامات الترقيم الأساسية مع الإيموجيات المسموحة فقط
  const allowedPattern = /[\u0600-\u06FF\s0-9a-zA-Z\.,!؟\(\):\/\-😊💛🌸🤍😋]/gu;
  const matches = text.match(allowedPattern);
  
  return matches ? matches.join('') : text;
};
