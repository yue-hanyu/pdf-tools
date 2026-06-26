const tools = [
  {
    title: '文档扫描',
    desc: '拍照或上传图片，扫描成PDF或图片',
    icon: '📷',
    href: '/scan',
    color: 'bg-sky-100',
    emoji: '📷',
    new: true,
  },
  {
    title: '合并PDF',
    desc: '将多个PDF文件合并成一个PDF文件',
    icon: '🔗',
    href: '/merge',
    color: 'bg-blue-100',
    emoji: '🔗',
  },
  {
    title: '拆分PDF',
    desc: '按页拆分PDF文件，提取指定页面',
    icon: '✂️',
    href: '/split',
    color: 'bg-green-100',
    emoji: '✂️',
  },
  {
    title: '提取页面',
    desc: '从PDF中提取指定页面生成新文件',
    icon: '📑',
    href: '/extract',
    color: 'bg-purple-100',
    emoji: '📑',
  },
  {
    title: '删除页面',
    desc: '删除PDF中不需要的页面',
    icon: '🗑️',
    href: '/delete',
    color: 'bg-red-100',
    emoji: '🗑️',
  },
  {
    title: '旋转PDF',
    desc: '旋转PDF页面方向，支持90°/180°/270°',
    icon: '🔄',
    href: '/rotate',
    color: 'bg-orange-100',
    emoji: '🔄',
  },
  {
    title: 'PDF信息',
    desc: '查看PDF文件信息：页数、大小等',
    icon: 'ℹ️',
    href: '/info',
    color: 'bg-gray-100',
    emoji: 'ℹ️',
  },
];

export default function Home() {
  return (
    <div>
      <div className="text-center mb-12">
        <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">
          免费在线 PDF 工具
        </h1>
        <p className="text-gray-500 max-w-lg mx-auto">
          所有操作在浏览器本地完成，文件不上传服务器，保护你的隐私安全。
        </p>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {tools.map((tool) => (
          <a
            key={tool.href}
            href={tool.href}
            className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm hover:shadow-md transition-all duration-200 hover:-translate-y-0.5 cursor-pointer group"
          >
            <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-2xl ${tool.color} mb-4`}>
              {tool.emoji}
            </div>
            <h2 className="font-semibold text-gray-900 mb-1 group-hover:text-blue-600 transition-colors">
              {tool.title}
              {tool.new && <span className="ml-2 text-xs bg-red-100 text-red-600 px-1.5 py-0.5 rounded-full font-normal">NEW</span>}
            </h2>
            <p className="text-sm text-gray-500">{tool.desc}</p>
          </a>
        ))}
      </div>

      <div className="mt-16 bg-white rounded-2xl border border-gray-100 p-6 sm:p-8">
        <h2 className="font-semibold text-gray-900 mb-4">💡 为什么选择我们？</h2>
        <div className="grid sm:grid-cols-3 gap-6 text-sm text-gray-500">
          <div>
            <div className="font-medium text-gray-700 mb-1">🔒 本地处理</div>
            <p>所有操作在浏览器本地完成，文件不会上传到任何服务器。</p>
          </div>
          <div>
            <div className="font-medium text-gray-700 mb-1">⚡ 快速高效</div>
            <p>无需等待上传下载，即拖即用，秒级处理。</p>
          </div>
          <div>
            <div className="font-medium text-gray-700 mb-1">💰 完全免费</div>
            <p>无使用次数限制，无水印，无需注册登录。</p>
          </div>
        </div>
      </div>
    </div>
  );
}
