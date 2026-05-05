import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSupabaseAdmin } from "@/lib/supabase";

async function requireAdmin(request: NextRequest) {
  const authHeader = request.headers.get("Authorization");
  if (!authHeader?.startsWith("Bearer ")) {
    throw new Error("Unauthorized");
  }

  const token = authHeader.substring(7);
  const supabaseAdmin = getSupabaseAdmin();
  const {
    data: { user },
    error,
  } = await supabaseAdmin.auth.getUser(token);

  if (error || !user) {
    throw new Error("Unauthorized");
  }

  const adminEmails = (process.env.ADMIN_EMAILS || "")
    .split(",")
    .map((e) => e.trim());
  if (!adminEmails.includes(user.email || "")) {
    throw new Error("Forbidden");
  }

  return user;
}

export async function GET(request: NextRequest) {
  try {
    await requireAdmin(request);

    const { searchParams } = new URL(request.url);
    const action = searchParams.get("action");

    if (action === "stats") {
      const today = new Date().toISOString().split("T")[0];

      const [totalUsers, totalGenerations, todayUsage] = await Promise.all([
        prisma.user.count(),
        prisma.generation.count(),
        prisma.dailyUsage.aggregate({
          where: { date: today },
          _sum: { count: true },
        }),
      ]);

      const completedGenerations = await prisma.generation.count({
        where: { status: "completed" },
      });

      const failedGenerations = await prisma.generation.count({
        where: { status: "failed" },
      });

      return NextResponse.json({
        totalUsers,
        totalGenerations,
        completedGenerations,
        failedGenerations,
        todayGenerations: todayUsage._sum.count || 0,
      });
    }

    if (action === "users") {
      const users = await prisma.user.findMany({
        orderBy: { createdAt: "desc" },
        take: 100,
        include: {
          _count: { select: { generations: true } },
        },
      });
      return NextResponse.json({ users });
    }

    return NextResponse.json({ error: "Unknown action" }, { status: 400 });
  } catch (error: any) {
    if (error.message === "Unauthorized") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (error.message === "Forbidden") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    console.error("GET /api/admin error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
