import { put } from '@vercel/blob';
import { kv } from '@vercel/kv';
import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const file = formData.get('file') as File;
    if (!file) {
      return NextResponse.json({ error: '没有文件' }, { status: 400 });
    }

    if (file.size > 4.5 * 1024 * 1024) {
      return NextResponse.json({ error: '文件不能超过 4.5 MB' }, { status: 400 });
    }

    const blob = await put(file.name, file, {
      access: 'public',
      token: process.env.BLOB_READ_WRITE_TOKEN,
    });

    const photo = {
      id: blob.url,
      name: file.name,
      url: blob.url,
      downloadUrl: blob.downloadUrl,
      uploadedAt: new Date().toISOString(),
    };
    await kv.lpush('photos', JSON.stringify(photo));

    return NextResponse.json({ success: true, photo });
  } catch (error) {
    return NextResponse.json({ error: '上传失败' }, { status: 500 });
  }
}