'use client';

export default function FileUpload({ onFiles, multiple = false, accept = '.pdf' }) {
  const handleDrop = (e) => {
    e.preventDefault();
    const files = Array.from(e.dataTransfer.files).filter(f => f.type === 'application/pdf');
    if (files.length > 0) onFiles(multiple ? files : [files[0]]);
  };

  const handleInput = (e) => {
    const files = Array.from(e.target.files).filter(f => f.type === 'application/pdf');
    if (files.length > 0) onFiles(multiple ? files : [files[0]]);
  };

  return (
    <div
      onDrop={handleDrop}
      onDragOver={(e) => e.preventDefault()}
      onClick={() => document.getElementById('file-input').click()}
      className="border-2 border-dashed border-gray-200 rounded-2xl p-12 text-center cursor-pointer hover:border-blue-400 hover:bg-blue-50/30 transition-all"
    >
      <div className="text-4xl mb-4">📄</div>
      <p className="text-gray-700 font-medium mb-1">
        拖拽PDF文件到这里，或点击选择
      </p>
      <p className="text-sm text-gray-400">
        {multiple ? '支持选择多个PDF文件' : '支持选择单个PDF文件'}
      </p>
      <input
        id="file-input"
        type="file"
        accept={accept}
        multiple={multiple}
        onChange={handleInput}
        className="hidden"
      />
    </div>
  );
}
