"use client";

import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";

interface Generation {
  id: string;
  inputUrl: string;
  outputUrl: string | null;
  status: string;
  model: string;
  prompt: string | null;
  createdAt: string;
}

export default function DashboardPage() {
  const [user, setUser] = useState<{ id: string; email: string } | null>(null);
  const [quota, setQuota] = useState<{ used: number; limit: number; remaining: number } | null>(null);
  const [generations, setGenerations] = useState<Generation[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        if (!session) {
          window.location.href = "/login";
        }
      }
    );

    loadData();

    return () => subscription.unsubscribe();
  }, []);

  async function loadData() {
    const {
      data: { session },
    } = await supabase.auth.getSession();

    if (!session) {
      window.location.href = "/login";
      return;
    }

    setUser({ id: session.user.id, email: session.user.email || "" });

    const headers = { Authorization: `Bearer ${session.access_token}` };

    const [quotaRes, historyRes] = await Promise.allSettled([
      fetch("/api/generate?action=quota", { headers }),
      fetch("/api/generate?action=history", { headers }),
    ]);

    if (quotaRes.status === "fulfilled" && quotaRes.value.ok) {
      const data = await quotaRes.value.json();
      setQuota(data);
    }

    if (historyRes.status === "fulfilled" && historyRes.value.ok) {
      const data = await historyRes.value.json();
      setGenerations(data.generations);
    }

    setLoading(false);
  }

  const handleLogout = async () => {
    await supabase.auth.signOut();
    window.location.href = "/";
  };

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary-500 border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Dashboard</h1>
          <p className="text-sm text-dark-200">{user?.email}</p>
        </div>
        <button onClick={handleLogout} className="btn-ghost text-sm">
          退出登录
        </button>
      </div>

      {/* 统计 */}
      <div className="mb-8 grid gap-4 sm:grid-cols-3">
        <div className="card">
          <p className="text-sm text-dark-200">今日剩余</p>
          <p className="mt-1 text-3xl font-bold text-green-400">
            {quota?.remaining ?? "—"}
          </p>
          <p className="text-xs text-dark-300">每天 {quota?.limit ?? 30} 次免费额度</p>
        </div>
        <div className="card">
          <p className="text-sm text-dark-200">今日已用</p>
          <p className="mt-1 text-3xl font-bold">{quota?.used ?? 0}</p>
        </div>
        <div className="card">
          <p className="text-sm text-dark-200">历史生成</p>
          <p className="mt-1 text-3xl font-bold">{generations.length}</p>
        </div>
      </div>

      {/* 快捷操作 */}
      <div className="mb-8">
        <a href="/studio" className="btn-primary">
          开始创作
        </a>
      </div>

      {/* 历史记录 */}
      <div>
        <h2 className="mb-4 text-lg font-semibold">生成历史</h2>

        {generations.length === 0 ? (
          <div className="card text-center py-12">
            <p className="text-dark-200">
              还没有生成记录。{" "}
              <a href="/studio" className="text-primary-400 hover:underline">
                去创作第一张！
              </a>
            </p>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {generations.map((gen) => (
              <div key={gen.id} className="card group overflow-hidden !p-0">
                <div className="relative aspect-square">
                  {gen.outputUrl && gen.status === "completed" ? (
                    <img
                      src={gen.outputUrl}
                      alt="Generated"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center bg-dark-700">
                      <span className="text-sm text-dark-300">
                        {gen.status === "failed" ? "失败" : "处理中..."}
                      </span>
                    </div>
                  )}
                  <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-dark-100">{gen.model}</span>
                      <span className="text-xs text-dark-100">
                        {new Date(gen.createdAt).toLocaleDateString("zh-CN")}
                      </span>
                    </div>
                    {gen.prompt && (
                      <p className="mt-1 truncate text-xs text-dark-200">
                        {gen.prompt}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
