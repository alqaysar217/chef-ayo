/**
 * @fileOverview نظام كاش محلي سريع (Stale-While-Revalidate) لبيانات المتجر الأساسية.
 */

const CACHE_PREFIX = 'chefayo_v1_';

export const saveToCache = (key: string, data: any) => {
  if (typeof window === 'undefined') return;
  try {
    // تجنب تخزين الصور الضخمة في الـ LocalStorage لتجنب امتلاء المساحة
    const sanitizedData = Array.isArray(data) 
      ? data.map(item => {
          const newItem = { ...item };
          if (newItem.image && newItem.image.length > 5000) delete newItem.image;
          if (newItem.gallery) delete newItem.gallery;
          return newItem;
        })
      : data;

    const cacheObj = {
      timestamp: Date.now(),
      data: sanitizedData
    };
    localStorage.setItem(CACHE_PREFIX + key, JSON.stringify(cacheObj));
  } catch (e) {
    console.warn('Cache save failed:', e);
  }
};

export const getFromCache = (key: string) => {
  if (typeof window === 'undefined') return null;
  const cached = localStorage.getItem(CACHE_PREFIX + key);
  if (!cached) return null;
  try {
    const { data } = JSON.parse(cached);
    return data;
  } catch (e) {
    return null;
  }
};
