import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "PixelForge — AI 图片风格转换",
  description: "用 AI 变换图片风格。上传图片，选风格，几秒出图。完全免费。",
  keywords: ["AI图片", "图片转图片", "AI艺术", "风格转换", "免费AI"],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="zh-CN" className="dark">
      <body className="min-h-screen bg-dark-900 font-sans antialiased">
        <div className="relative flex min-h-screen flex-col">
          <Header />
          <main className="flex-1">{children}</main>
          <Footer />
        </div>
      </body>
    </html>
  );
}

function Header() {
  return (
    <header className="sticky top-0 z-50 border-b border-dark-400/50 bg-dark-900/80 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <a href="/" className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-primary-500 to-purple-600">
            <svg className="h-5 w-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          </div>
          <span className="text-lg font-bold">PixelForge</span>
        </a>

        <nav className="hidden items-center gap-8 md:flex">
          <a href="/studio" className="text-sm text-dark-100 transition-colors hover:text-white">Studio</a>
          <a href="/dashboard" className="text-sm text-dark-100 transition-colors hover:text-white">Dashboard</a>
        </nav>

        <div className="flex items-center gap-3">
          <a href="/login" className="btn-ghost text-sm">登录</a>
          <a href="/register" className="btn-primary text-sm !px-4 !py-2">免费注册</a>
        </div>
      </div>
    </header>
  );
}

function Footer() {
  return (
    <footer className="border-t border-dark-400/50 bg-dark-800/50">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
          <div>
            <div className="flex items-center gap-2">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-primary-500 to-purple-600">
                <svg className="h-4 w-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              </div>
              <span className="font-bold">PixelForge</span>
            </div>
            <p className="mt-3 text-sm text-dark-200">AI 驱动的图片风格转换，完全免费。</p>
          </div>
          <div>
            <h4 className="mb-3 text-sm font-semibold text-white">产品</h4>
            <ul className="space-y-2 text-sm text-dark-200">
              <li><a href="/studio" className="hover:text-white transition-colors">Studio</a></li>
              <li><a href="/dashboard" className="hover:text-white transition-colors">Dashboard</a></li>
            </ul>
          </div>
          <div>
            <h4 className="mb-3 text-sm font-semibold text-white">关于</h4>
            <ul className="space-y-2 text-sm text-dark-200">
              <li><a href="#" className="hover:text-white transition-colors">关于</a></li>
              <li><a href="https://github.com/honghuizhang2-wq/aizhhhh" className="hover:text-white transition-colors">GitHub</a></li>
            </ul>
          </div>
          <div>
            <h4 className="mb-3 text-sm font-semibold text-white">技术</h4>
            <ul className="space-y-2 text-sm text-dark-200">
              <li>Next.js + Tailwind</li>
              <li>Cloudflare Workers AI</li>
              <li>Supabase</li>
            </ul>
          </div>
        </div>
        <div className="mt-8 border-t border-dark-400/50 pt-8 text-center text-sm text-dark-300">
          © {new Date().getFullYear()} PixelForge. MIT License.
        </div>
      </div>
    </footer>
  );
}
