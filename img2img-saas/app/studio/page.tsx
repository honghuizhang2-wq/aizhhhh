"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import { supabase } from "@/lib/supabase";
import { STYLE_PRESETS, AVAILABLE_MODELS } from "@/lib/cloudflare-ai";

export default function StudioPage() {
  const [image, setImage] = useState<string | null>(null);
  const [fileName, setFileName] = useState("");
  const [prompt, setPrompt] = useState("");
  const [strength, setStrength] = useState(0.7);
  const [selectedModel, setSelectedModel] = useState("img2img");
  const [selectedStyle, setSelectedStyle] = useState("none");
  const [generating, setGenerating] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [quota, setQuota] = useState<{ used: number; limit: number; remaining: number } | null>(null);
  const [authChecked, setAuthChecked] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [dragOver, setDragOver] = useState(false);

  useEffect(() => {
    // 检查登录状态
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        if (!session) {
          window.location.href = "/login";
        } else {
          setAuthChecked(true);
          loadQuota(session.access_token);
        }
      }
    );

    // 初始检查
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!session) {
        window.location.href = "/login";
      } else {
        setAuthChecked(true);
        loadQuota(session.access_token);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  async function loadQuota(token?: string) {
    try {
      const accessToken = token || (await supabase.auth.getSession()).data.session?.access_token;
      if (!accessToken) return;

      const res = await fetch("/api/generate?action=quota", {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      if (res.ok) {
        const data = await res.json();
        setQuota(data);
      }
    } catch {
      // 额度加载失败不影响主功能，静默处理
    }
  }

  const handleFile = useCallback((file: File) => {
    if (!file.type.startsWith("image/")) {
      setError("请上传图片文件");
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setError("图片大小不能超过 10MB");
      return;
    }

    setFileName(file.name);
    setError("");
    setResult(null);

    const reader = new FileReader();
    reader.onload = (e) => {
      setImage(e.target?.result as string);
    };
    reader.readAsDataURL(file);
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setDragOver(false);
      const file = e.dataTransfer.files[0];
      if (file) handleFile(file);
    },
    [handleFile]
  );

  const handleGenerate = async () => {
    if (!image) {
      setError("请先上传图片");
      return;
    }

    setGenerating(true);
    setError("");
    setResult(null);

    try {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!session) {
        setError("请先登录");
        setGenerating(false);
        return;
      }

      const stylePrompt =
        STYLE_PRESETS.find((s) => s.id === selectedStyle)?.prompt || "";
      const fullPrompt = [prompt, stylePrompt].filter(Boolean).join(", ");

      const res = await fetch("/api/generate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({
          image,
          prompt: fullPrompt,
          strength,
          model: selectedModel,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "生成失败");
        return;
      }

      setResult(data.outputUrl);
      setQuota({
        used: data.used,
        limit: data.limit,
        remaining: data.remaining,
      });
    } catch (err: any) {
      setError(err.message || "出了点问题");
    } finally {
      setGenerating(false);
    }
  };

  const handleDownload = () => {
    if (!result) return;
    const a = document.createElement("a");
    a.href = result;
    a.download = `pixelforge-${Date.now()}.png`;
    a.click();
  };

  const selectedModelInfo = AVAILABLE_MODELS.find(
    (m) => m.id === selectedModel
  );

  // 等待认证检查完成
  if (!authChecked) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary-500 border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* 顶部 */}
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Studio</h1>
          <p className="text-sm text-dark-200">上传图片，用 AI 变换风格</p>
        </div>
        {quota && (
          <div className="card !px-4 !py-2 flex items-center gap-2">
            <svg className="h-5 w-5 text-green-400" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span className="text-sm font-semibold">
              今日剩余 {quota.remaining}/{quota.limit}
            </span>
          </div>
        )}
      </div>

      <div className="grid gap-8 lg:grid-cols-[1fr_320px]">
        {/* 主区域 */}
        <div className="space-y-6">
          {/* 上传 / 预览 */}
          <div className="grid gap-6 md:grid-cols-2">
            {/* 输入图 */}
            <div>
              <label className="mb-2 block text-sm font-medium text-dark-100">
                原图
              </label>
              {image ? (
                <div className="group relative overflow-hidden rounded-2xl border border-dark-400">
                  <img src={image} alt="Input" className="aspect-square w-full object-cover" />
                  <div className="absolute inset-0 flex items-center justify-center bg-black/50 opacity-0 transition-opacity group-hover:opacity-100">
                    <button onClick={() => { setImage(null); setFileName(""); setResult(null); }} className="btn-secondary !px-4 !py-2 text-sm">
                      移除
                    </button>
                  </div>
                  <div className="absolute bottom-2 left-2 rounded bg-dark-800/80 px-2 py-1 text-xs text-dark-100">
                    {fileName}
                  </div>
                </div>
              ) : (
                <div
                  onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
                  onDragLeave={() => setDragOver(false)}
                  onDrop={handleDrop}
                  onClick={() => fileInputRef.current?.click()}
                  className={`flex aspect-square cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed transition-colors ${
                    dragOver ? "border-primary-500 bg-primary-500/10" : "border-dark-400 hover:border-dark-300 hover:bg-dark-800"
                  }`}
                >
                  <svg className="mb-3 h-10 w-10 text-dark-300" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5" />
                  </svg>
                  <p className="text-sm font-medium text-dark-100">拖拽图片到这里，或点击上传</p>
                  <p className="mt-1 text-xs text-dark-300">PNG, JPG, WEBP · 最大 10MB</p>
                </div>
              )}
              <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={(e) => { const file = e.target.files?.[0]; if (file) handleFile(file); }} />
            </div>

            {/* 输出图 */}
            <div>
              <label className="mb-2 block text-sm font-medium text-dark-100">结果</label>
              {result ? (
                <div className="group relative overflow-hidden rounded-2xl border border-dark-400">
                  <img src={result} alt="Generated" className="aspect-square w-full object-cover" />
                  <div className="absolute inset-0 flex items-center justify-center gap-2 bg-black/50 opacity-0 transition-opacity group-hover:opacity-100">
                    <button onClick={handleDownload} className="btn-primary !px-4 !py-2 text-sm">下载</button>
                  </div>
                </div>
              ) : (
                <div className="flex aspect-square flex-col items-center justify-center rounded-2xl border-2 border-dashed border-dark-400">
                  {generating ? (
                    <div className="text-center">
                      <div className="mx-auto mb-3 h-10 w-10 animate-spin rounded-full border-2 border-primary-500 border-t-transparent" />
                      <p className="text-sm font-medium text-dark-100">生成中...</p>
                      <p className="mt-1 text-xs text-dark-300">大约需要 5-15 秒</p>
                    </div>
                  ) : (
                    <>
                      <svg className="mb-3 h-10 w-10 text-dark-300" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09zM18.259 8.715L18 9.75l-.259-1.035a3.375 3.375 0 00-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 002.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 002.455 2.456L21.75 6l-1.036.259a3.375 3.375 0 00-2.455 2.456z" />
                      </svg>
                      <p className="text-sm text-dark-300">生成结果会显示在这里</p>
                    </>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* 错误 */}
          {error && (
            <div className="rounded-lg bg-red-500/10 p-4">
              <p className="text-sm text-red-400">{error}</p>
            </div>
          )}

          {/* 生成按钮 */}
          <button
            onClick={handleGenerate}
            disabled={!image || generating || (quota !== null && quota.remaining <= 0)}
            className="btn-primary w-full !py-4 text-base animate-pulse-glow disabled:animate-none"
          >
            {generating ? (
              <span className="flex items-center gap-2">
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                生成中...
              </span>
            ) : quota && quota.remaining <= 0 ? (
              "今日额度已用完，明天再来"
            ) : (
              "开始生成"
            )}
          </button>
        </div>

        {/* 侧边栏 */}
        <div className="space-y-6">
          {/* 模型选择 */}
          <div className="card">
            <h3 className="mb-4 text-sm font-semibold text-dark-100">模型</h3>
            <div className="space-y-2">
              {AVAILABLE_MODELS.map((model) => (
                <button
                  key={model.id}
                  onClick={() => setSelectedModel(model.id)}
                  className={`w-full rounded-lg border p-3 text-left transition-colors ${
                    selectedModel === model.id
                      ? "border-primary-500 bg-primary-500/10"
                      : "border-dark-400 hover:border-dark-300"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">{model.name}</span>
                    <span className="text-xs text-green-400">免费</span>
                  </div>
                  <p className="mt-0.5 text-xs text-dark-300">{model.description}</p>
                </button>
              ))}
            </div>
          </div>

          {/* 风格预设 */}
          <div className="card">
            <h3 className="mb-4 text-sm font-semibold text-dark-100">风格</h3>
            <div className="grid grid-cols-2 gap-2">
              {STYLE_PRESETS.map((style) => (
                <button
                  key={style.id}
                  onClick={() => setSelectedStyle(style.id)}
                  className={`rounded-lg border px-3 py-2 text-xs font-medium transition-colors ${
                    selectedStyle === style.id
                      ? "border-primary-500 bg-primary-500/10 text-primary-400"
                      : "border-dark-400 text-dark-100 hover:border-dark-300"
                  }`}
                >
                  {style.name}
                </button>
              ))}
            </div>
          </div>

          {/* 变换强度 */}
          <div className="card">
            <div className="mb-2 flex items-center justify-between">
              <h3 className="text-sm font-semibold text-dark-100">变换强度</h3>
              <span className="text-sm font-mono text-dark-200">{strength.toFixed(2)}</span>
            </div>
            <input type="range" min="0.1" max="1.0" step="0.05" value={strength} onChange={(e) => setStrength(parseFloat(e.target.value))} className="w-full accent-primary-500" />
            <div className="mt-1 flex justify-between text-xs text-dark-300">
              <span>微调</span>
              <span>大幅</span>
            </div>
          </div>

          {/* 提示词 */}
          <div className="card">
            <h3 className="mb-2 text-sm font-semibold text-dark-100">
              提示词 <span className="font-normal text-dark-300">（可选）</span>
            </h3>
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="描述你想要的效果... 例如 '变成日落色调'"
              className="input !min-h-[80px] resize-none"
              rows={3}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
