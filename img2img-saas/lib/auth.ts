import { getSupabaseAdmin } from "./supabase";
import { prisma } from "./prisma";

const DAILY_FREE_LIMIT = 30; // 每人每天免费 30 次

export async function getCurrentUser(request: Request) {
  const authHeader = request.headers.get("Authorization");
  if (!authHeader?.startsWith("Bearer ")) {
    return null;
  }

  const token = authHeader.substring(7);
  const supabaseAdmin = getSupabaseAdmin();

  const {
    data: { user },
    error,
  } = await supabaseAdmin.auth.getUser(token);

  if (error || !user) {
    return null;
  }

  // 获取或创建用户
  let dbUser = await prisma.user.findUnique({
    where: { email: user.email! },
  });

  if (!dbUser) {
    dbUser = await prisma.user.create({
      data: {
        id: user.id,
        email: user.email!,
        credits: DAILY_FREE_LIMIT,
      },
    });
  }

  return dbUser;
}

export async function requireAuth(request: Request) {
  const user = await getCurrentUser(request);
  if (!user) {
    throw new Error("Unauthorized");
  }
  return user;
}

// 获取今日已用次数
export async function getTodayUsage(userId: string): Promise<number> {
  const today = new Date().toISOString().split("T")[0]; // YYYY-MM-DD
  const usage = await prisma.dailyUsage.findUnique({
    where: { userId_date: { userId, date: today } },
  });
  return usage?.count || 0;
}

// 记录今日使用
export async function recordUsage(userId: string): Promise<void> {
  const today = new Date().toISOString().split("T")[0];
  await prisma.dailyUsage.upsert({
    where: { userId_date: { userId, date: today } },
    update: { count: { increment: 1 } },
    create: { userId, date: today, count: 1 },
  });
}

// 检查是否还有今日额度
export async function hasQuota(userId: string): Promise<boolean> {
  const used = await getTodayUsage(userId);
  return used < DAILY_FREE_LIMIT;
}

export { DAILY_FREE_LIMIT };
