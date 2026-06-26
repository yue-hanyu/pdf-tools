'use client';

import { useState, useCallback } from 'react';
import { PDFDocument, degrees } from 'pdf-lib';
import FileUpload from '@/components/FileUpload';

const ROTATIONS = [
  { value: 90, label: '顺时针90°' },
  { value: 180, label: '旋转180°' },
  { value: 270, label: '逆时针90°' },
];

export default function RotatePage() {
  const [file, setFile] = useState(null);
  const [pageCount, setPageCount] = useState(0);
  const [angle, setAngle] = useState(90);
  const [processing, setProcessing] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState('');
  const [scope, setScope] = useState('all'); // 'all' | 'range'
  const [range, setRange] = useState('');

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

  const doRotate = async () => {
    if (!file) return;
    setProcessing(true);
    setError('');

    try {
      const buf = await file.arrayBuffer();
      const pdf = await PDFDocument.load(buf);
      const totalPages = pdf.getPageCount();

      let targetPages = [];
      if (scope === 'all') {
        targetPages = pdf.getPageIndices();
      } else {
        const parts = range.split(',').map(s => s.trim());
        for (const part of parts) {
          if (part.includes('-')) {
            const [s, e] = part.split('-').map(n => parseInt(n.trim()));
            for (let i = s; i <= e; i++) targetPages.push(i - 1);
          } else {
            const p = parseInt(part);
            if (!isNaN(p)) targetPages.push(p - 1);
          }
        }
        targetPages = [...new Set(targetPages)].filter(p => p >= 0 && p < totalPages);
      }

      for (const pageIdx of targetPages) {
        const page = pdf.getPage(pageIdx);
        page.setRotation(degrees((page.getRotation().angle + angle) % 360));
      }

      const bytes = await pdf.save();
      const blob = new Blob([bytes], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `旋转_${file.name}`;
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
        <h1 className="text-2xl font-bold text-gray-900 mt-2">🔄 旋转PDF</h1>
        <p className="text-gray-500 mt-1">旋转PDF页面方向</p>
      </div>

      {!file ? (
        <FileUpload onFiles={handleFile} />
      ) : (
        <div className="bg-white rounded-xl border border-gray-100 p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <p className="font-medium text-gray-800">{file.name}</p>
              <p className="text-sm text-gray-400">共 {pageCount} 页</p>
            </div>
            <button onClick={clearAll} className="text-sm text-gray-400 hover:text-red-500">重新选择</button>
          </div>

          <label className="text-sm text-gray-600 block mb-3">选择旋转角度</label>
          <div className="flex gap-3 mb-6">
            {ROTATIONS.map(r => (
              <button
                key={r.value}
                onClick={() => setAngle(r.value)}
                className={`px-4 py-2.5 rounded-lg text-sm font-medium border ${
                  angle === r.value ? 'bg-blue-50 border-blue-200 text-blue-700' : 'bg-white border-gray-200 text-gray-600 hover:border-gray-300'
                }`}
              >
                {r.label}
              </button>
            ))}
          </div>

          <div className="flex gap-4 mb-6">
            <button
              onClick={() => setScope('all')}
              className={`px-4 py-2 rounded-lg text-sm font-medium ${scope === 'all' ? 'bg-blue-100 text-blue-700' : 'bg-gray-50 text-gray-500'}`}
            >
              所有页面
            </button>
            <button
              onClick={() => setScope('range')}
              className={`px-4 py-2 rounded-lg text-sm font-medium ${scope === 'range' ? 'bg-blue-100 text-blue-700' : 'bg-gray-50 text-gray-500'}`}
            >
              指定页面
            </button>
          </div>

          {scope === 'range' && (
            <input
              value={range}
              onChange={(e) => setRange(e.target.value)}
              placeholder={`例如: 1,3,5-7（共1-${pageCount}页）`}
              className="w-full px-4 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-blue-400"
            />
          )}

          {error && <p className="mt-4 text-sm text-red-500">{error}</p>}

          <button
            onClick={doRotate}
            disabled={processing}
            className="mt-4 px-8 py-3 bg-blue-600 text-white rounded-xl font-medium hover:bg-blue-700 disabled:bg-gray-200 disabled:text-gray-400 transition-all"
          >
            {processing ? '处理中...' : '开始旋转'}
          </button>

          {done && (
            <div className="mt-4 p-4 bg-green-50 border border-green-100 rounded-xl text-sm text-green-700">
              ✅ 旋转完成！文件已自动下载。
            </div>
          )}
        </div>
      )}
    </div>
  );
}
