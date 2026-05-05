export default function PricingPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
      <div className="mb-16 text-center">
        <h1 className="text-3xl font-bold sm:text-5xl">完全免费</h1>
        <p className="mt-4 text-lg text-dark-200">
          没有订阅，没有隐藏收费，没有信用卡。
        </p>
      </div>

      <div className="mx-auto max-w-lg">
        <div className="card border-primary-500 text-center">
          <h3 className="text-lg font-bold">免费版</h3>
          <div className="mt-2">
            <span className="text-5xl font-bold">$0</span>
          </div>
          <p className="mt-2 text-sm text-dark-200">永久免费</p>

          <ul className="mt-8 space-y-3 text-left text-sm">
            {[
              "每天 30 次图片生成",
              "8 种风格预设",
              "支持 img2img + txt2img",
              "图片自动保存到云端",
              "无需信用卡",
            ].map((item) => (
              <li key={item} className="flex items-center gap-2">
                <svg className="h-5 w-5 text-green-400 flex-shrink-0" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                </svg>
                {item}
              </li>
            ))}
          </ul>

          <a href="/register" className="btn-primary mt-8 w-full">
            立即注册
          </a>
        </div>
      </div>

      {/* FAQ */}
      <div className="mx-auto mt-24 max-w-2xl">
        <h2 className="mb-8 text-center text-2xl font-bold">常见问题</h2>
        <div className="space-y-6">
          {[
            {
              q: "真的完全免费？",
              a: "是的。我们使用 Cloudflare Workers AI 免费推理服务，每天有足够的额度供所有用户使用。没有隐藏收费。",
            },
            {
              q: "每天 30 次够用吗？",
              a: "对大多数用户来说足够了。额度每天 00:00 UTC 重置，不用白不用。",
            },
            {
              q: "图片会保存吗？",
              a: "会。你的生成结果会自动上传到 Supabase Storage，随时可以在 Dashboard 查看和下载。",
            },
            {
              q: "支持哪些图片格式？",
              a: "支持 PNG、JPG、WEBP，最大 10MB。",
            },
          ].map((item) => (
            <div key={item.q} className="card">
              <h3 className="mb-2 font-semibold">{item.q}</h3>
              <p className="text-sm text-dark-200">{item.a}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
