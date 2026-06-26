'use client';

import { useState, useEffect, useRef } from 'react';

export default function PdfViewer({ file, pageNumber = 1 }) {
  const canvasRef = useRef(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!file) return;
    setLoading(true);

    const renderPdf = async () => {
      try {
        const pdfjsLib = await import('pdfjs-dist');
        pdfjsLib.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js`;
        
        const arrayBuffer = await file.arrayBuffer();
        const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
        const page = await pdf.getPage(pageNumber);
        
        const scale = 1;
        const viewport = page.getViewport({ scale });
        
        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d');
        canvas.width = viewport.width;
        canvas.height = viewport.height;
        
        await page.render({ canvasContext: ctx, viewport }).promise;
        setLoading(false);
      } catch (err) {
        console.error('PDF渲染失败:', err);
        setLoading(false);
      }
    };

    renderPdf();
  }, [file, pageNumber]);

  if (!file) return null;

  return (
    <div className="relative">
      {loading && (
        <div className="absolute inset-0 flex items-center justify-center bg-white/80">
          <div className="text-sm text-gray-400">加载中...</div>
        </div>
      )}
      <canvas ref={canvasRef} className="max-w-full h-auto border border-gray-100 rounded-lg shadow-sm" />
    </div>
  );
}
