'use client';

import { useState, useCallback } from 'react';
import { PDFDocument } from 'pdf-lib';
import FileUpload from '@/components/FileUpload';

export default function SplitPage() {
  const [file, setFile] = useState(null);
  const [pageCount, setPageCount] = useState(0);
  const [processing, setProcessing] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState('');
  const [mode, setMode] = useState('range'); // 'range' | 'every'
  const [range, setRange] = useState('');
  const [every, setEvery] = useState(1);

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

  const doSplit = async () => {
    if (!file) return;
    setProcessing(true);
    setError('');

    try {
      const buf = await file.arrayBuffer();
      const pdf = await PDFDocument.load(buf);
      const totalPages = pdf.getPageCount();

      let pagesToExtract = [];

      if (mode === 'range') {
        // 解析范围: "1,3,5-7"
        const parts = range.split(',').map(s => s.trim());
        for (const part of parts) {
          if (part.includes('-')) {
            const [start, end] = part.split('-').map(n => parseInt(n.trim()));
            for (let i = start; i <= end; i++) pagesToExtract.push(i - 1);
          } else {
            const p = parseInt(part);
            if (!isNaN(p)) pagesToExtract.push(p - 1);
          }
        }
      } else {
        // 每N页一份
        for (let i = 0; i < totalPages; i += every) {
          const end = Math.min(i + every, totalPages);
          for (let j = i; j < end; j++) pagesToExtract.push(j);
        }
      }

      pagesToExtract = [...new Set(pagesToExtract)].filter(p => p >= 0 && p < totalPages);

      if (pagesToExtract.length === 0) {
        setError('没有有效的页码');
        setProcessing(false);
        return;
      }

      const newPdf = await PDFDocument.create();
      const pages = await newPdf.copyPages(pdf, pagesToExtract);
      pages.forEach(p => newPdf.addPage(p));

      const bytes = await newPdf.save();
      const blob = new Blob([bytes], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `拆分_${file.name}`;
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
        <h1 className="text-2xl font-bold text-gray-900 mt-2">✂️ 拆分PDF</h1>
        <p className="text-gray-500 mt-1">按页码或间隔拆分PDF文件</p>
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

          <div className="flex gap-4 mb-6">
            <button
              onClick={() => setMode('range')}
              className={`px-4 py-2 rounded-lg text-sm font-medium ${mode === 'range' ? 'bg-blue-100 text-blue-700' : 'bg-gray-50 text-gray-500'}`}
            >
              指定页码
            </button>
            <button
              onClick={() => setMode('every')}
              className={`px-4 py-2 rounded-lg text-sm font-medium ${mode === 'every' ? 'bg-blue-100 text-blue-700' : 'bg-gray-50 text-gray-500'}`}
            >
              按间隔拆分
            </button>
          </div>

          {mode === 'range' ? (
            <div>
              <label className="text-sm text-gray-600 block mb-2">输入页码（支持 1,3,5-7 格式）</label>
              <input
                value={range}
                onChange={(e) => setRange(e.target.value)}
                placeholder={`例如: 1,3,5-7（共1-${pageCount}页）`}
                className="w-full px-4 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-blue-400"
              />
            </div>
          ) : (
            <div>
              <label className="text-sm text-gray-600 block mb-2">每几页拆分为一份</label>
              <input
                type="number"
                min={1}
                max={pageCount}
                value={every}
                onChange={(e) => setEvery(parseInt(e.target.value) || 1)}
                className="w-24 px-4 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-blue-400"
              />
              <p className="text-xs text-gray-400 mt-1">将拆分为约 {Math.ceil(pageCount / every)} 个文件</p>
            </div>
          )}

          {error && <p className="mt-4 text-sm text-red-500">{error}</p>}

          <button
            onClick={doSplit}
            disabled={processing}
            className="mt-4 px-8 py-3 bg-blue-600 text-white rounded-xl font-medium hover:bg-blue-700 disabled:bg-gray-200 disabled:text-gray-400 transition-all"
          >
            {processing ? '处理中...' : '开始拆分'}
          </button>

          {done && (
            <div className="mt-4 p-4 bg-green-50 border border-green-100 rounded-xl text-sm text-green-700">
              ✅ 拆分完成！文件已自动下载。
            </div>
          )}
        </div>
      )}
    </div>
  );
}
