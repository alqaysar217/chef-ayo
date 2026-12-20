
import { NextResponse } from 'next/server';

/**
 * @fileOverview محول صور ديناميكي لتحويل Base64 إلى روابط حقيقية لمحركات البحث ومنصات التواصل.
 */

export async function GET(
  request: Request,
  { params }: { params: { productId: string } }
) {
  const { productId } = params;

  try {
    // جلب بيانات المنتج من Firestore عبر REST API لتجنب تحميل مكتبة Firebase كاملة في الـ Edge
    const project_id = "studio-6651111687-1f414";
    const firestoreUrl = `https://firestore.googleapis.com/v1/projects/${project_id}/databases/(default)/documents/products/${productId}`;
    
    const response = await fetch(firestoreUrl);
    if (!response.ok) return new Response('Not Found', { status: 404 });

    const data = await response.json();
    const base64Image = data.fields?.image?.stringValue;

    if (!base64Image || !base64Image.startsWith('data:image')) {
      return new Response('Invalid Image', { status: 400 });
    }

    // استخراج البيانات الثنائية من Base64
    const base64Data = base64Image.split(',')[1];
    const contentType = base64Image.split(';')[0].split(':')[1];
    const buffer = Buffer.from(base64Data, 'base64');

    return new Response(buffer, {
      headers: {
        'Content-Type': contentType,
        'Cache-Control': 'public, max-age=86400',
      },
    });
  } catch (error) {
    return new Response('Error', { status: 500 });
  }
}
