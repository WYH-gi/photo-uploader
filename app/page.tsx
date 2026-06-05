'use client';

import { useState, useEffect } from 'react';

export default function Home() {
  const [photos, setPhotos] = useState<any[]>([]);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    fetch('/api/list')
      .then(res => res.json())
      .then(data => setPhotos(data.photos || []));
  }, []);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    const formData = new FormData();
    formData.append('file', file);

    try {
      const res = await fetch('/api/upload', { method: 'POST', body: formData });
      const data = await res.json();
      if (data.success) {
        const listRes = await fetch('/api/list');
        const listData = await listRes.json();
        setPhotos(listData.photos || []);
      } else {
        alert(data.error || '上传失败');
      }
    } catch (err) {
      alert('上传出错');
    } finally {
      setUploading(false);
    }
  };

  return (
    <main className="max-w-4xl mx-auto p-4">
      <h1 className="text-3xl font-bold mb-4">📷 照片上传与下载</h1>
      <label className="inline-block px-4 py-2 bg-blue-500 text-white rounded cursor-pointer hover:bg-blue-600">
        {uploading ? '上传中...' : '选择照片并上传'}
        <input
          type="file"
          accept="image/*"
          onChange={handleUpload}
          className="hidden"
          disabled={uploading}
        />
      </label>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mt-6">
        {photos.map((photo, i) => (
          <div key={i} className="border rounded p-2 shadow-sm">
            <img
              src={photo.url}
              alt={photo.name}
              className="w-full h-40 object-cover rounded"
              loading="lazy"
            />
            <p className="text-sm truncate mt-1">{photo.name}</p>
            <a
              href={photo.downloadUrl}
              download={photo.name}
              className="text-blue-500 text-sm underline"
            >
              下载原图
            </a>
          </div>
        ))}
      </div>
    </main>
  );
}
