export default function HomePage() {
  return (
    <div className="animate-fade-in">
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-primary-600/10 via-transparent to-transparent" />
        <div className="absolute left-1/2 top-0 h-[600px] w-[600px] -translate-x-1/2 rounded-full bg-primary-600/5 blur-3xl" />

        <div className="relative mx-auto max-w-7xl px-4 py-24 sm:px-6 sm:py-32 lg:px-8 lg:py-40">
          <div className="mx-auto max-w-3xl text-center">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-dark-400 bg-dark-800 px-4 py-1.5 text-sm">
              <span className="h-2 w-2 rounded-full bg-green-400" />
              <span className="text-dark-100">Cloudflare Workers AI 驱动 · 完全免费</span>
            </div>

            <h1 className="text-4xl font-bold tracking-tight sm:text-6xl lg:text-7xl">
              用 AI <span className="gradient-text">变换图片风格</span>
            </h1>

            <p className="mt-6 text-lg text-dark-100 sm:text-xl">
              上传任意图片，选择风格，AI 帮你变成惊艳的艺术作品。<br/>
              不需要设计技能——只需要想象力。
            </p>

            <div className="mt-10 flex flex-col items-center gap-4 sm:flex-row sm:justify-center">
              <a href="/studio" className="btn-primary !px-8 !py-4 text-base">
                免费开始创作
              </a>
              <a href="#styles" className="btn-secondary !py-4 text-base">
                看看效果 ↓
              </a>
            </div>

            <p className="mt-4 text-sm text-dark-200">
              每天 30 次免费额度 · 无需信用卡 · 无需注册即可预览
            </p>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="mb-16 text-center">
          <h2 className="text-3xl font-bold sm:text-4xl">三步搞定</h2>
          <p className="mt-4 text-dark-200">简单到不需要教程</p>
        </div>

        <div className="grid gap-8 md:grid-cols-3">
          {[
            {
              step: "1",
              title: "上传图片",
              desc: "拖拽或点击上传任何照片或图片",
              icon: (
                <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5" />
              ),
            },
            {
              step: "2",
              title: "选风格",
              desc: "动漫、油画、赛博朋克、像素风……随便挑",
              icon: (
                <path strokeLinecap="round" strokeLinejoin="round" d="M9.53 16.122a3 3 0 00-5.78 1.128 2.25 2.25 0 01-2.4 2.245 4.5 4.5 0 008.4-2.245c0-.399-.078-.78-.22-1.128zm0 0a15.998 15.998 0 003.388-1.62m-5.043-.025a15.994 15.994 0 011.622-3.395m3.42 3.42a15.995 15.995 0 004.764-4.648l3.876-5.814a1.151 1.151 0 00-1.597-1.597L14.146 6.32a15.996 15.996 0 00-4.649 4.763m3.42 3.42a6.776 6.776 0 00-3.42-3.42" />
              ),
            },
            {
              step: "3",
              title: "下载结果",
              desc: "几秒出图，直接下载使用",
              icon: (
                <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3" />
              ),
            },
          ].map((item) => (
            <div key={item.step} className="card group text-center">
              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary-600/10 text-primary-400 transition-colors group-hover:bg-primary-600/20">
                <svg className="h-7 w-7" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                  {item.icon}
                </svg>
              </div>
              <div className="mb-2 text-sm font-semibold text-primary-400">步骤 {item.step}</div>
              <h3 className="mb-2 text-lg font-bold">{item.title}</h3>
              <p className="text-sm text-dark-200">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Styles */}
      <section id="styles" className="border-y border-dark-400/50 bg-dark-800/30">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <div className="mb-16 text-center">
            <h2 className="text-3xl font-bold sm:text-4xl">8 种风格任你选</h2>
            <p className="mt-4 text-dark-200">从动漫到油画——找到你想要的感觉</p>
          </div>

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            {[
              { name: "动漫", color: "from-pink-500 to-rose-600" },
              { name: "油画", color: "from-amber-500 to-orange-600" },
              { name: "赛博朋克", color: "from-cyan-500 to-blue-600" },
              { name: "水彩", color: "from-teal-500 to-emerald-600" },
              { name: "像素风", color: "from-green-500 to-lime-600" },
              { name: "素描", color: "from-gray-400 to-gray-600" },
              { name: "3D 渲染", color: "from-violet-500 to-purple-600" },
              { name: "自定义", color: "from-primary-500 to-indigo-600" },
            ].map((style) => (
              <div key={style.name} className="group relative aspect-square overflow-hidden rounded-2xl">
                <div className={`absolute inset-0 bg-gradient-to-br ${style.color} opacity-80 transition-opacity group-hover:opacity-100`} />
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-lg font-bold text-white drop-shadow-lg">{style.name}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 为什么免费 */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="card mx-auto max-w-2xl text-center">
          <h2 className="text-2xl font-bold sm:text-3xl">为什么完全免费？</h2>
          <p className="mt-4 text-dark-200">
            我们使用 Cloudflare Workers AI 提供的免费推理服务，<br/>
            每天 10,000 次调用额度足够支撑所有用户。<br/>
            没有隐藏收费，没有"试用到期"。
          </p>
          <div className="mt-8">
            <a href="/register" className="btn-primary !px-8 !py-4 text-base">
              立即注册 →
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
