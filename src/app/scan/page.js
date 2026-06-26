'use client';

import { useState, useRef, useCallback } from 'react';
import { PDFDocument } from 'pdf-lib';
import Tesseract from 'tesseract.js';

export default function ScanPage() {
  const [mode, setMode] = useState(null); // 'camera' | 'upload' | 'edit'
  const [image, setImage] = useState(null); // captured/uploaded image data URL
  const [filter, setFilter] = useState('original'); // original | grayscale | bw | enhance
  const [processing, setProcessing] = useState(false);
  const [ocrText, setOcrText] = useState('');
  const [ocrProgress, setOcrProgress] = useState(0);
  const [ocrDone, setOcrDone] = useState(false);
  const fileInputRef = useRef(null);
  const canvasRef = useRef(null);
  const videoRef = useRef(null);
  const streamRef = useRef(null);

  // 打开摄像头
  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: 'environment', width: { ideal: 1920 } } 
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      setMode('camera');
    } catch (err) {
      alert('无法打开摄像头: ' + err.message + '\n可以用上传图片代替');
    }
  };

  // 拍照
  const capturePhoto = () => {
    const video = videoRef.current;
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(video, 0, 0);
    const dataUrl = canvas.toDataURL('image/jpeg', 0.9);
    
    // 关闭摄像头
    stopCamera();
    
    setImage(dataUrl);
    setMode('edit');
  };

  // 关闭摄像头
  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    setMode(null);
  };

  // 上传图片
  const handleUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      setImage(ev.target.result);
      setMode('edit');
    };
    reader.readAsDataURL(file);
  };

  // 应用滤镜到canvas
  const applyFilter = useCallback((img, filterType) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    
    const imgEl = new window.Image();
    imgEl.onload = () => {
      const maxW = 800;
      const scale = imgEl.width > maxW ? maxW / imgEl.width : 1;
      canvas.width = imgEl.width * scale;
      canvas.height = imgEl.height * scale;
      
      ctx.drawImage(imgEl, 0, 0, canvas.width, canvas.height);
      
      if (filterType === 'original') return;
      
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const data = imageData.data;
      
      for (let i = 0; i < data.length; i += 4) {
        const r = data[i];
        const g = data[i + 1];
        const b = data[i + 2];
        const gray = 0.299 * r + 0.587 * g + 0.114 * b;
        
        if (filterType === 'grayscale') {
          data[i] = data[i + 1] = data[i + 2] = gray;
        } else if (filterType === 'bw') {
          const val = gray > 128 ? 255 : 0;
          data[i] = data[i + 1] = data[i + 2] = val;
        } else if (filterType === 'enhance') {
          const enhanced = 128 + (gray - 128) * 1.5;
          const v = Math.max(0, Math.min(255, enhanced));
          data[i] = data[i + 1] = data[i + 2] = v;
        }
      }
      ctx.putImageData(imageData, 0, 0);
    };
    imgEl.src = img;
  }, []);

  // 滤镜变更
  const changeFilter = (f) => {
    setFilter(f);
    setTimeout(() => applyFilter(image, f), 50);
  };

  // 导出为PDF
  const exportPdf = async () => {
    setProcessing(true);
    try {
      const canvas = canvasRef.current;
      const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/jpeg', 0.9));
      const arrayBuf = await blob.arrayBuffer();
      
      const pdfDoc = await PDFDocument.create();
      const imageEmbed = await pdfDoc.embedJpg(arrayBuf);
      const page = pdfDoc.addPage([imageEmbed.width, imageEmbed.height]);
      page.drawImage(imageEmbed, { x: 0, y: 0 });
      
      const pdfBytes = await pdfDoc.save();
      const pdfBlob = new Blob([pdfBytes], { type: 'application/pdf' });
      const url = URL.createObjectURL(pdfBlob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `扫描文档_${Date.now()}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      alert('导出失败: ' + err.message);
    }
    setProcessing(false);
  };

  // 导出为图片
  const exportImage = () => {
    const canvas = canvasRef.current;
    const link = document.createElement('a');
    link.download = `扫描_${Date.now()}.jpg`;
    link.href = canvas.toDataURL('image/jpeg', 0.95);
    link.click();
  };

  // 重新来
  // OCR识别
  const doOcr = async () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    setOcrText('');
    setOcrDone(false);
    setOcrProgress(0);
    setProcessing(true);

    try {
      const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
      const { data } = await Tesseract.recognize(blob, 'chi_sim+eng', {
        logger: m => {
          if (m.status === 'recognizing text') {
            setOcrProgress(Math.round(m.progress * 100));
          }
        }
      });
      setOcrText(data.text);
      setOcrDone(true);
    } catch (err) {
      setOcrText('识别失败：' + err.message);
    }
    setProcessing(false);
  };

  // 复制文字
  const copyText = () => {
    navigator.clipboard.writeText(ocrText).then(() => {
      alert('已复制到剪贴板');
    }).catch(() => {
      // 降级方案
      const ta = document.createElement('textarea');
      ta.value = ocrText;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    });
  };

  const reset = () => {
    stopCamera();
    setImage(null);
    setMode(null);
    setFilter('original');
    setOcrText('');
    setOcrDone(false);
    setOcrProgress(0);
  };

  return (
    <div>
      <div className="mb-8">
        <a href="/" className="text-sm text-blue-600 hover:underline">← 返回首页</a>
        <h1 className="text-2xl font-bold text-gray-900 mt-2">📷 文档扫描</h1>
        <p className="text-gray-500 mt-1">拍照或上传图片，扫描成PDF或图片</p>
      </div>

      {/* 选择模式 */}
      {!mode && (
        <div className="grid sm:grid-cols-2 gap-4">
          <button onClick={startCamera} className="bg-white rounded-2xl border border-gray-100 p-8 text-center hover:shadow-md transition-all group">
            <div className="text-4xl mb-3">📷</div>
            <div className="font-semibold text-gray-800 group-hover:text-blue-600">拍照扫描</div>
            <div className="text-sm text-gray-400 mt-1">使用摄像头拍摄文档</div>
          </button>
          <button onClick={() => fileInputRef.current?.click()} className="bg-white rounded-2xl border border-gray-100 p-8 text-center hover:shadow-md transition-all group">
            <div className="text-4xl mb-3">🖼️</div>
            <div className="font-semibold text-gray-800 group-hover:text-blue-600">上传图片</div>
            <div className="text-sm text-gray-400 mt-1">从电脑选择图片文件</div>
            <input ref={fileInputRef} type="file" accept="image/*" onChange={handleUpload} className="hidden" />
          </button>
        </div>
      )}

      {/* 摄像头模式 */}
      {mode === 'camera' && (
        <div className="bg-black rounded-2xl overflow-hidden">
          <video ref={videoRef} autoPlay playsInline className="w-full max-h-[70vh] object-contain" />
          <div className="p-4 flex justify-center gap-4 bg-black/80">
            <button onClick={stopCamera} className="px-6 py-2 bg-gray-600 text-white rounded-lg text-sm">取消</button>
            <button onClick={capturePhoto} className="px-8 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium">拍照</button>
          </div>
        </div>
      )}

      {/* 编辑模式 */}
      {mode === 'edit' && image && (
        <div>
          <div className="bg-white rounded-2xl border border-gray-100 p-4 sm:p-6">
            {/* 预览 */}
            <div className="mb-6">
              <canvas ref={canvasRef} className="max-w-full h-auto rounded-lg border border-gray-100" />
            </div>

            {/* 滤镜选择 */}
            <div className="mb-6">
              <label className="text-sm font-medium text-gray-700 block mb-3">图片增强</label>
              <div className="flex flex-wrap gap-2">
                {[
                  { key: 'original', label: '原图', emoji: '🖼️' },
                  { key: 'grayscale', label: '灰度', emoji: '⚪' },
                  { key: 'bw', label: '黑白', emoji: '⬛' },
                  { key: 'enhance', label: '增强', emoji: '✨' },
                ].map(f => (
                  <button key={f.key} onClick={() => changeFilter(f.key)}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                      filter === f.key ? 'bg-blue-100 text-blue-700 border border-blue-200' : 'bg-gray-50 text-gray-600 border border-gray-100 hover:border-gray-200'
                    }`}
                  >
                    {f.emoji} {f.label}
                  </button>
                ))}
              </div>
            </div>

            {/* OCR识别 */}
            <div className="mb-6 p-4 bg-gray-50 rounded-xl border border-gray-100">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-medium text-gray-700">🔤 文字识别 (OCR)</h3>
                {!ocrDone && !processing && (
                  <button onClick={doOcr}
                    className="text-sm text-blue-600 hover:underline font-medium"
                  >
                    识别文字
                  </button>
                )}
              </div>

              {processing && (
                <div className="mb-3">
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div className="bg-blue-600 h-2 rounded-full transition-all duration-300" style={{width: ocrProgress + '%'}}></div>
                  </div>
                  <p className="text-xs text-gray-400 mt-1">识别中 {ocrProgress}%</p>
                </div>
              )}

              {ocrText && (
                <div>
                  <textarea readOnly value={ocrText}
                    className="w-full h-32 p-3 text-sm text-gray-700 border border-gray-200 rounded-lg resize-none focus:outline-none"
                  />
                  <div className="flex gap-2 mt-2">
                    <button onClick={copyText}
                      className="text-sm px-3 py-1.5 bg-white border border-gray-200 rounded-lg hover:bg-gray-50"
                    >
                      📋 复制文字
                    </button>
                    <button onClick={doOcr}
                      className="text-sm px-3 py-1.5 bg-white border border-gray-200 rounded-lg hover:bg-gray-50"
                    >
                      🔄 重新识别
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* 操作按钮 */}
            <div className="flex flex-wrap gap-3">
              <button onClick={exportPdf} disabled={processing}
                className="px-6 py-2.5 bg-blue-600 text-white rounded-xl text-sm font-medium hover:bg-blue-700 disabled:bg-gray-200 disabled:text-gray-400 transition-all"
              >
                {processing ? '处理中...' : '📄 导出PDF'}
              </button>
              <button onClick={exportImage}
                className="px-6 py-2.5 bg-white text-gray-700 rounded-xl text-sm font-medium border border-gray-200 hover:bg-gray-50 transition-all"
              >
                🖼️ 保存图片
              </button>
              <button onClick={reset}
                className="px-6 py-2.5 bg-white text-gray-500 rounded-xl text-sm border border-gray-200 hover:bg-gray-50 transition-all"
              >
                🔄 重新扫描
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 初始加载时渲染预览 */}
      {image && mode === 'edit' && !canvasRef.current?.width && (
        <script dangerouslySetInnerHTML={{
          __html: `setTimeout(() => {document.querySelector('button[class*="bg-blue-100"]')?.click()}, 100)`
        }} />
      )}
    </div>
  );
}
