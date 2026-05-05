"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabase";

export default function RegisterPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    if (password.length < 6) {
      setError("密码至少 6 个字符");
      setLoading(false);
      return;
    }

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: `${window.location.origin}/studio`,
      },
    });

    if (error) {
      setError(error.message);
    } else if (data.user?.identities?.length === 0) {
      setError("该邮箱已注册");
    } else {
      setSuccess(true);
    }
    setLoading(false);
  };

  if (success) {
    return (
      <div className="flex min-h-[80vh] items-center justify-center px-4">
        <div className="card w-full max-w-md text-center">
          <div className="mb-4 text-5xl">✉️</div>
          <h1 className="text-2xl font-bold">查看邮箱</h1>
          <p className="mt-4 text-dark-200">
            我们向 <span className="font-medium text-white">{email}</span> 发送了确认链接。<br/>
            点击链接激活账户，即可享受每天 30 次免费额度！
          </p>
          <a href="/login" className="btn-primary mt-8 inline-flex">
            去登录
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-[80vh] items-center justify-center px-4">
      <div className="card w-full max-w-md">
        <div className="mb-8 text-center">
          <h1 className="text-2xl font-bold">创建账户</h1>
          <p className="mt-2 text-sm text-dark-200">
            每天 30 次免费额度，永久有效
          </p>
        </div>

        <form onSubmit={handleRegister} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-dark-100">邮箱</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="input"
              required
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-dark-100">密码</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="至少 6 个字符"
              className="input"
              required
              minLength={6}
            />
          </div>

          {error && (
            <div className="rounded-lg bg-red-500/10 p-3">
              <p className="text-sm text-red-400">{error}</p>
            </div>
          )}

          <button type="submit" disabled={loading} className="btn-primary w-full">
            {loading ? "创建中..." : "免费注册"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-dark-200">
          已有账户？{" "}
          <a href="/login" className="font-medium text-primary-400 hover:text-primary-300">
            登录
          </a>
        </p>
      </div>
    </div>
  );
}
