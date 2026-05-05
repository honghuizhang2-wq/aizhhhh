"use client";

import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";

export default function AdminPage() {
  const [stats, setStats] = useState<any>(null);
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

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
    try {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!session) {
        window.location.href = "/login";
        return;
      }

      const headers = { Authorization: `Bearer ${session.access_token}` };

      const [statsRes, usersRes] = await Promise.all([
        fetch("/api/admin?action=stats", { headers }),
        fetch("/api/admin?action=users", { headers }),
      ]);

      if (statsRes.status === 403 || usersRes.status === 403) {
        setError("没有管理员权限");
        setLoading(false);
        return;
      }

      if (statsRes.ok) setStats(await statsRes.json());
      if (usersRes.ok) {
        const data = await usersRes.json();
        setUsers(data.users);
      }
    } catch (err: any) {
      setError(err.message);
    }
    setLoading(false);
  }

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary-500 border-t-transparent" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="card max-w-md text-center">
          <p className="text-red-400">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <h1 className="mb-8 text-2xl font-bold">管理后台</h1>

      {/* 统计 */}
      <div className="mb-8 grid gap-4 sm:grid-cols-4">
        <div className="card">
          <p className="text-sm text-dark-200">总用户</p>
          <p className="mt-1 text-3xl font-bold">{stats?.totalUsers || 0}</p>
        </div>
        <div className="card">
          <p className="text-sm text-dark-200">总生成</p>
          <p className="mt-1 text-3xl font-bold">{stats?.totalGenerations || 0}</p>
        </div>
        <div className="card">
          <p className="text-sm text-dark-200">今日生成</p>
          <p className="mt-1 text-3xl font-bold text-green-400">{stats?.todayGenerations || 0}</p>
        </div>
        <div className="card">
          <p className="text-sm text-dark-200">成功率</p>
          <p className="mt-1 text-3xl font-bold">
            {stats?.totalGenerations
              ? Math.round((stats.completedGenerations / stats.totalGenerations) * 100)
              : 0}%
          </p>
        </div>
      </div>

      {/* 用户列表 */}
      <div className="card overflow-hidden !p-0">
        <div className="border-b border-dark-400 px-6 py-4">
          <h2 className="font-semibold">用户</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-dark-400 text-left text-dark-200">
                <th className="px-6 py-3 font-medium">邮箱</th>
                <th className="px-6 py-3 font-medium">生成次数</th>
                <th className="px-6 py-3 font-medium">注册时间</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr key={user.id} className="border-b border-dark-400/50 transition-colors hover:bg-dark-700">
                  <td className="px-6 py-3">{user.email}</td>
                  <td className="px-6 py-3">{user._count.generations}</td>
                  <td className="px-6 py-3 text-dark-200">
                    {new Date(user.createdAt).toLocaleDateString("zh-CN")}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
