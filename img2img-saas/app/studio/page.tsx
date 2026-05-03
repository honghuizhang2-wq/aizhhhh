"use client";

import { useState, useRef, useCallback } from "react";
import { supabase } from "@/lib/supabase";
import { STYLE_PRESETS, AVAILABLE_MODELS } from "@/lib/stability";

export default function StudioPage() {
  const [image, setImage] = useState<string | null>(null);
  const [fileName, setFileName] = useState("");
  const [prompt, setPrompt] = useState("");
  const [strength, setStrength] = useState(0.7);
  const [selectedModel, setSelectedModel] = useState("sd3.5-medium");
  const [selectedStyle, setSelectedStyle] = useState("none");
  const [generating, setGenerating] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [credits, setCredits] = useState<number | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [dragOver, setDragOver] = useState(false);

  // Load user credits
  useState(() => {
    loadCredits();
  });

  async function loadCredits() {
    const {
      data: { session },
    } = await supabase.auth.getSession();
    if (!session) return;

    const res = await fetch("/api/generate?action=credits", {
      headers: { Authorization: `Bearer ${session.access_token}` },
    });
    if (res.ok) {
      const data = await res.json();
      setCredits(data.credits);
    }
  }

  const handleFile = useCallback((file: File) => {
    if (!file.type.startsWith("image/")) {
      setError("Please upload an image file");
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setError("Image must be under 10MB");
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
      setError("Please upload an image first");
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
        setError("Please sign in to generate images");
        setGenerating(false);
        return;
      }

      // Build full prompt with style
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
        setError(data.error || "Generation failed");
        return;
      }

      setResult(data.outputUrl);
      setCredits(data.remainingCredits);
    } catch (err: any) {
      setError(err.message || "Something went wrong");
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

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Top bar */}
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Studio</h1>
          <p className="text-sm text-dark-200">
            Upload an image and transform it with AI
          </p>
        </div>
        {credits !== null && (
          <div className="card !px-4 !py-2 flex items-center gap-2">
            <svg
              className="h-5 w-5 text-yellow-400"
              fill="currentColor"
              viewBox="0 0 20 20"
            >
              <path d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.736 6.979C9.208 6.193 9.696 6 10 6c.304 0 .792.193 1.264.979a1 1 0 001.715-1.029C12.279 4.784 11.232 4 10 4s-2.279.784-2.979 1.95c-.285.475-.507 1-.67 1.55H6a1 1 0 000 2h.013a9.358 9.358 0 000 1H6a1 1 0 100 2h.351c.163.55.385 1.075.67 1.55C7.721 15.216 8.768 16 10 16s2.279-.784 2.979-1.95a1 1 0 10-1.715-1.029c-.472.786-.96.979-1.264.979-.304 0-.792-.193-1.264-.979a5.937 5.937 0 01-.432-.525H10a1 1 0 100-2H8.003a7.37 7.37 0 010-1H10a1 1 0 100-2H8.304c.142-.21.292-.414.432-.525z" />
            </svg>
            <span className="text-sm font-semibold">{credits} credits</span>
          </div>
        )}
      </div>

      <div className="grid gap-8 lg:grid-cols-[1fr_320px]">
        {/* Main area */}
        <div className="space-y-6">
          {/* Upload / Preview */}
          <div className="grid gap-6 md:grid-cols-2">
            {/* Input Image */}
            <div>
              <label className="mb-2 block text-sm font-medium text-dark-100">
                Input Image
              </label>
              {image ? (
                <div className="group relative overflow-hidden rounded-2xl border border-dark-400">
                  <img
                    src={image}
                    alt="Input"
                    className="aspect-square w-full object-cover"
                  />
                  <div className="absolute inset-0 flex items-center justify-center bg-black/50 opacity-0 transition-opacity group-hover:opacity-100">
                    <button
                      onClick={() => {
                        setImage(null);
                        setFileName("");
                        setResult(null);
                      }}
                      className="btn-secondary !px-4 !py-2 text-sm"
                    >
                      Remove
                    </button>
                  </div>
                  <div className="absolute bottom-2 left-2 rounded bg-dark-800/80 px-2 py-1 text-xs text-dark-100">
                    {fileName}
                  </div>
                </div>
              ) : (
                <div
                  onDragOver={(e) => {
                    e.preventDefault();
                    setDragOver(true);
                  }}
                  onDragLeave={() => setDragOver(false)}
                  onDrop={handleDrop}
                  onClick={() => fileInputRef.current?.click()}
                  className={`flex aspect-square cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed transition-colors ${
                    dragOver
                      ? "border-primary-500 bg-primary-500/10"
                      : "border-dark-400 hover:border-dark-300 hover:bg-dark-800"
                  }`}
                >
                  <svg
                    className="mb-3 h-10 w-10 text-dark-300"
                    fill="none"
                    viewBox="0 0 24 24"
                    strokeWidth={1.5}
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5"
                    />
                  </svg>
                  <p className="text-sm font-medium text-dark-100">
                    Drop image here or click to upload
                  </p>
                  <p className="mt-1 text-xs text-dark-300">
                    PNG, JPG, WEBP · Max 10MB
                  </p>
                </div>
              )}
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) handleFile(file);
                }}
              />
            </div>

            {/* Output Image */}
            <div>
              <label className="mb-2 block text-sm font-medium text-dark-100">
                Result
              </label>
              {result ? (
                <div className="group relative overflow-hidden rounded-2xl border border-dark-400">
                  <img
                    src={result}
                    alt="Generated"
                    className="aspect-square w-full object-cover"
                  />
                  <div className="absolute inset-0 flex items-center justify-center gap-2 bg-black/50 opacity-0 transition-opacity group-hover:opacity-100">
                    <button
                      onClick={handleDownload}
                      className="btn-primary !px-4 !py-2 text-sm"
                    >
                      Download
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex aspect-square flex-col items-center justify-center rounded-2xl border-2 border-dashed border-dark-400">
                  {generating ? (
                    <div className="text-center">
                      <div className="mx-auto mb-3 h-10 w-10 animate-spin rounded-full border-2 border-primary-500 border-t-transparent" />
                      <p className="text-sm font-medium text-dark-100">
                        Generating...
                      </p>
                      <p className="mt-1 text-xs text-dark-300">
                        This may take 10-30 seconds
                      </p>
                    </div>
                  ) : (
                    <>
                      <svg
                        className="mb-3 h-10 w-10 text-dark-300"
                        fill="none"
                        viewBox="0 0 24 24"
                        strokeWidth={1.5}
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09zM18.259 8.715L18 9.75l-.259-1.035a3.375 3.375 0 00-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 002.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 002.455 2.456L21.75 6l-1.036.259a3.375 3.375 0 00-2.455 2.456z"
                        />
                      </svg>
                      <p className="text-sm text-dark-300">
                        Your result will appear here
                      </p>
                    </>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Error */}
          {error && (
            <div className="rounded-lg bg-red-500/10 p-4">
              <p className="text-sm text-red-400">{error}</p>
            </div>
          )}

          {/* Generate Button */}
          <button
            onClick={handleGenerate}
            disabled={!image || generating}
            className="btn-primary w-full !py-4 text-base animate-pulse-glow disabled:animate-none"
          >
            {generating ? (
              <span className="flex items-center gap-2">
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                Generating...
              </span>
            ) : (
              `Generate · ${selectedModelInfo?.costPerImage || 6} credits`
            )}
          </button>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Model Selection */}
          <div className="card">
            <h3 className="mb-4 text-sm font-semibold text-dark-100">Model</h3>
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
                    <span className="text-xs text-dark-200">
                      {model.costPerImage} credits
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs text-dark-300">
                    {model.description}
                  </p>
                </button>
              ))}
            </div>
          </div>

          {/* Style Preset */}
          <div className="card">
            <h3 className="mb-4 text-sm font-semibold text-dark-100">Style</h3>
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

          {/* Strength */}
          <div className="card">
            <div className="mb-2 flex items-center justify-between">
              <h3 className="text-sm font-semibold text-dark-100">
                Transformation Strength
              </h3>
              <span className="text-sm font-mono text-dark-200">
                {strength.toFixed(2)}
              </span>
            </div>
            <input
              type="range"
              min="0.1"
              max="1.0"
              step="0.05"
              value={strength}
              onChange={(e) => setStrength(parseFloat(e.target.value))}
              className="w-full accent-primary-500"
            />
            <div className="mt-1 flex justify-between text-xs text-dark-300">
              <span>Subtle</span>
              <span>Dramatic</span>
            </div>
          </div>

          {/* Prompt */}
          <div className="card">
            <h3 className="mb-2 text-sm font-semibold text-dark-100">
              Prompt{" "}
              <span className="font-normal text-dark-300">(optional)</span>
            </h3>
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Describe what you want... e.g. 'make it look like a sunset'"
              className="input !min-h-[80px] resize-none"
              rows={3}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
