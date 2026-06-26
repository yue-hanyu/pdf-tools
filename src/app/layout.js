import './globals.css';

export const metadata = {
  title: 'PDF小工具 - 免费在线PDF处理',
  description: '免费在线PDF工具，支持PDF合并、拆分、页面提取、旋转等。无需上传服务器，所有操作在浏览器本地完成，保护你的隐私。',
  keywords: 'PDF工具,PDF合并,PDF拆分,PDF处理,免费PDF,在线PDF',
};

export default function RootLayout({ children }) {
  return (
    <html lang="zh-CN">
      <body className="bg-gray-50 min-h-screen">
        <nav className="bg-white border-b border-gray-100 sticky top-0 z-50">
          <div className="max-w-5xl mx-auto px-4 h-14 flex items-center justify-between">
            <a href="/" className="font-bold text-lg text-gray-800 hover:text-blue-600 transition-colors">
              📄 PDF小工具
            </a>
            <div className="flex gap-4 text-sm text-gray-500">
              <span className="hidden sm:inline">浏览器本地处理 · 不上传服务器</span>
            </div>
          </div>
        </nav>
        <main className="max-w-5xl mx-auto px-4 py-8">
          {children}
        </main>
        <footer className="border-t border-gray-100 mt-16 py-8 text-center text-sm text-gray-400">
          <p>PDF小工具 · 所有操作在浏览器本地完成，文件不上传服务器</p>
        </footer>
      </body>
    </html>
  );
}
