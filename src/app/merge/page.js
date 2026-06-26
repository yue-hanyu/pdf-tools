'use client';

import { useState, useCallback } from 'react';
import { PDFDocument } from 'pdf-lib';
import FileUpload from '@/components/FileUpload';

export default function MergePage() {
  const [files, setFiles] = useState([]);
  const [processing, setProcessing] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState('');

  const handleFiles = useCallback((newFiles) => {
    setFiles(prev => [...prev, ...newFiles]);
    setDone(false);
    setError('');
  }, []);

  const removeFile = (index) => {
    setFiles(prev => prev.filter((_, i) => i !== index));
    setDone(false);
  };

  const mergePDFs = async () => {
    if (files.length < 2) {
      setError('请至少选择2个PDF文件');
      return;
    }
    setProcessing(true);
    setError('');

    try {
      const mergedPdf = await PDFDocument.create();

      for (const file of files) {
        const arrayBuffer = await file.arrayBuffer();
        const pdf = await PDFDocument.load(arrayBuffer);
        const pages = await mergedPdf.copyPages(pdf, pdf.getPageIndices());
        pages.forEach(page => mergedPdf.addPage(page));
      }

      const pdfBytes = await mergedPdf.save();
      const blob = new Blob([pdfBytes], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);

      const a = document.createElement('a');
      a.href = url;
      a.download = `合并_${files.length}个文件.pdf`;
      a.click();
      URL.revokeObjectURL(url);

      setDone(true);
    } catch (err) {
      setError('处理失败：' + err.message);
    }
    setProcessing(false);
  };

  const formatSize = (bytes) => {
    if (bytes < 1024) return bytes + 'B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + 'KB';
    return (bytes / (1024 * 1024)).toFixed(1) + 'MB';
  };

  return (
    <div>
      <div className="mb-8">
        <a href="/" className="text-sm text-blue-600 hover:underline">← 返回首页</a>
        <h1 className="text-2xl font-bold text-gray-900 mt-2">🔗 合并PDF</h1>
        <p className="text-gray-500 mt-1">将多个PDF文件合并成一个PDF文件</p>
      </div>

      <FileUpload onFiles={handleFiles} multiple={true} />

      {files.length > 0 && (
        <div className="mt-6">
          <h2 className="font-medium text-gray-700 mb-3">已选择的文件 ({files.length}个)</h2>
          <div className="space-y-2">
            {files.map((file, i) => (
              <div key={i} className="flex items-center justify-between bg-white rounded-lg px-4 py-3 border border-gray-100">
                <div className="flex items-center gap-3">
                  <span className="text-sm font-medium text-gray-700 w-6">{i + 1}.</span>
                  <span className="text-sm text-gray-600 truncate max-w-[300px]">{file.name}</span>
                  <span className="text-xs text-gray-400">{formatSize(file.size)}</span>
                </div>
                <button onClick={() => removeFile(i)} className="text-red-400 hover:text-red-600 text-sm">删除</button>
              </div>
            ))}
          </div>
        </div>
      )}

      {error && <p className="mt-4 text-sm text-red-500">{error}</p>}

      <button
        onClick={mergePDFs}
        disabled={processing || files.length < 2}
        className="mt-6 w-full sm:w-auto px-8 py-3 bg-blue-600 text-white rounded-xl font-medium hover:bg-blue-700 disabled:bg-gray-200 disabled:text-gray-400 transition-all"
      >
        {processing ? '处理中...' : '开始合并'}
      </button>

      {done && (
        <div className="mt-4 p-4 bg-green-50 border border-green-100 rounded-xl text-sm text-green-700">
          ✅ 合并完成！文件已自动下载。
        </div>
      )}
    </div>
  );
}
