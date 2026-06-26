'use client';

import { useState, useCallback } from 'react';
import { PDFDocument } from 'pdf-lib';
import FileUpload from '@/components/FileUpload';

export default function DeletePage() {
  const [file, setFile] = useState(null);
  const [pageCount, setPageCount] = useState(0);
  const [pages, setPages] = useState('');
  const [processing, setProcessing] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState('');

  const handleFile = useCallback(async (files) => {
    const f = files[0];
    setFile(f);
    setDone(false);
    setError('');
    try {
      const buf = await f.arrayBuffer();
      const pdf = await PDFDocument.load(buf);
      setPageCount(pdf.getPageCount());
    } catch {
      setError('无法读取PDF文件');
    }
  }, []);

  const doDelete = async () => {
    if (!file) return;
    setProcessing(true);
    setError('');

    try {
      const buf = await file.arrayBuffer();
      const pdf = await PDFDocument.load(buf);
      const totalPages = pdf.getPageCount();

      const parts = pages.split(',').map(s => s.trim());
      const deleteIndices = new Set();

      for (const part of parts) {
        if (part.includes('-')) {
          const [start, end] = part.split('-').map(n => parseInt(n.trim()));
          for (let i = start; i <= end; i++) deleteIndices.add(i - 1);
        } else {
          const p = parseInt(part);
          if (!isNaN(p)) deleteIndices.add(p - 1);
        }
      }

      const keepIndices = [];
      for (let i = 0; i < totalPages; i++) {
        if (!deleteIndices.has(i)) keepIndices.push(i);
      }

      if (keepIndices.length === 0) {
        setError('删除后没有剩余页面');
        setProcessing(false);
        return;
      }

      const newPdf = await PDFDocument.create();
      const keptPages = await newPdf.copyPages(pdf, keepIndices);
      keptPages.forEach(p => newPdf.addPage(p));

      const bytes = await newPdf.save();
      const blob = new Blob([bytes], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `删除后_${file.name}`;
      a.click();
      URL.revokeObjectURL(url);

      setDone(true);
    } catch (err) {
      setError('处理失败：' + err.message);
    }
    setProcessing(false);
  };

  const clearAll = () => {
    setFile(null);
    setPageCount(0);
    setDone(false);
    setError('');
  };

  return (
    <div>
      <div className="mb-8">
        <a href="/" className="text-sm text-blue-600 hover:underline">← 返回首页</a>
        <h1 className="text-2xl font-bold text-gray-900 mt-2">🗑️ 删除页面</h1>
        <p className="text-gray-500 mt-1">删除PDF文件中不需要的页面</p>
      </div>

      {!file ? (
        <FileUpload onFiles={handleFile} />
      ) : (
        <div className="bg-white rounded-xl border border-gray-100 p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <p className="font-medium text-gray-800">{file.name}</p>
              <p className="text-sm text-gray-400">共 {pageCount} 页</p>
            </div>
            <button onClick={clearAll} className="text-sm text-gray-400 hover:text-red-500">重新选择</button>
          </div>

          <label className="text-sm text-gray-600 block mb-2">输入要删除的页码（支持 1,3,5-7 格式）</label>
          <input
            value={pages}
            onChange={(e) => setPages(e.target.value)}
            placeholder={`例如: 1,3,5-7（共1-${pageCount}页）`}
            className="w-full px-4 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-blue-400"
          />
          <p className="text-xs text-gray-400 mt-1">删除后将保留 {pageCount} 页中的部分页面</p>

          {error && <p className="mt-4 text-sm text-red-500">{error}</p>}

          <button
            onClick={doDelete}
            disabled={processing}
            className="mt-4 px-8 py-3 bg-blue-600 text-white rounded-xl font-medium hover:bg-blue-700 disabled:bg-gray-200 disabled:text-gray-400 transition-all"
          >
            {processing ? '处理中...' : '删除页面'}
          </button>

          {done && (
            <div className="mt-4 p-4 bg-green-50 border border-green-100 rounded-xl text-sm text-green-700">
              ✅ 删除完成！文件已自动下载。
            </div>
          )}
        </div>
      )}
    </div>
  );
}
