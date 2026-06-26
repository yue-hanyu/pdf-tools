'use client';

import { useState, useCallback } from 'react';
import { PDFDocument } from 'pdf-lib';
import FileUpload from '@/components/FileUpload';

export default function InfoPage() {
  const [file, setFile] = useState(null);
  const [info, setInfo] = useState(null);
  const [error, setError] = useState('');

  const handleFile = useCallback(async (files) => {
    const f = files[0];
    setFile(f);
    setError('');
    try {
      const buf = await f.arrayBuffer();
      const pdf = await PDFDocument.load(buf);
      
      const pages = pdf.getPageCount();
      const sizeKB = (buf.byteLength / 1024).toFixed(1);
      
      // 尝试获取标题
      const title = pdf.getTitle() || '无';
      const author = pdf.getAuthor() || '无';
      
      setInfo({ pages, sizeKB, title, author, name: f.name });
    } catch {
      setError('无法读取PDF文件');
    }
  }, []);

  const formatBytes = (bytes) => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
  };

  return (
    <div>
      <div className="mb-8">
        <a href="/" className="text-sm text-blue-600 hover:underline">← 返回首页</a>
        <h1 className="text-2xl font-bold text-gray-900 mt-2">ℹ️ PDF信息</h1>
        <p className="text-gray-500 mt-1">查看PDF文件的详细信息</p>
      </div>

      {!file ? (
        <FileUpload onFiles={handleFile} />
      ) : info ? (
        <div className="bg-white rounded-xl border border-gray-100 p-6">
          <div className="space-y-4">
            <div className="flex justify-between py-2 border-b border-gray-50">
              <span className="text-gray-500 text-sm">文件名</span>
              <span className="text-gray-800 text-sm font-medium">{info.name}</span>
            </div>
            <div className="flex justify-between py-2 border-b border-gray-50">
              <span className="text-gray-500 text-sm">页数</span>
              <span className="text-gray-800 text-sm font-medium">{info.pages} 页</span>
            </div>
            <div className="flex justify-between py-2 border-b border-gray-50">
              <span className="text-gray-500 text-sm">文件大小</span>
              <span className="text-gray-800 text-sm font-medium">{info.sizeKB} KB</span>
            </div>
            <div className="flex justify-between py-2 border-b border-gray-50">
              <span className="text-gray-500 text-sm">标题</span>
              <span className="text-gray-800 text-sm font-medium">{info.title}</span>
            </div>
            <div className="flex justify-between py-2">
              <span className="text-gray-500 text-sm">作者</span>
              <span className="text-gray-800 text-sm font-medium">{info.author}</span>
            </div>
          </div>

          <button
            onClick={() => { setFile(null); setInfo(null); }}
            className="mt-6 px-6 py-2.5 bg-blue-600 text-white rounded-xl text-sm font-medium hover:bg-blue-700 transition-all"
          >
            查看其他文件
          </button>
        </div>
      ) : null}

      {error && <p className="mt-4 text-sm text-red-500">{error}</p>}
    </div>
  );
}
