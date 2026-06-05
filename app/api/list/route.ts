import { kv } from '@vercel/kv';
import { NextResponse } from 'next/server';

export async function GET() {
  const photos = await kv.lrange('photos', 0, 2000);
  const parsed = photos.map(p => JSON.parse(p));
  return NextResponse.json({ photos: parsed });
}