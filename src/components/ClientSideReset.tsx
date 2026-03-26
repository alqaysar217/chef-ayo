"use client";

import { useEffect } from "react";

export function ClientSideReset() {
  useEffect(() => {
    // تنظيف المخزن المحلي وجلسات العمل
    localStorage.clear();
    sessionStorage.clear();

    // مسح IndexedDB المتعلق بـ Firebase
    const deleteIndexedDB = async () => {
      const databases = await window.indexedDB.databases();
      databases.forEach(db => {
        if (db.name && (db.name.includes("firebase") || db.name.includes("firestore"))) {
          window.indexedDB.deleteDatabase(db.name);
        }
      });
    };
    deleteIndexedDB();

    // إلغاء تسجيل أي Service Workers
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.getRegistrations().then((registrations) => {
        for (const registration of registrations) {
          registration.unregister();
        }
      });
    }
    
    console.log("Deep clean completed: Storage and Service Workers cleared.");
  }, []);

  return null;
}
