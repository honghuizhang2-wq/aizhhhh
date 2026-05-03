import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSupabaseAdmin } from "@/lib/supabase";

// Admin middleware — check if user email is in ADMIN_EMAILS env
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

  const adminEmails = (process.env.ADMIN_EMAILS || "").split(",").map((e) => e.trim());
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
      const [totalUsers, totalGenerations, totalRevenue, recentOrders] =
        await Promise.all([
          prisma.user.count(),
          prisma.generation.count(),
          prisma.order.aggregate({
            where: { status: "completed" },
            _sum: { amount: true },
          }),
          prisma.order.findMany({
            where: { status: "completed" },
            orderBy: { createdAt: "desc" },
            take: 10,
            include: { user: { select: { email: true } } },
          }),
        ]);

      return NextResponse.json({
        totalUsers,
        totalGenerations,
        totalRevenue: (totalRevenue._sum.amount || 0) / 100, // convert cents to dollars
        recentOrders,
      });
    }

    if (action === "users") {
      const users = await prisma.user.findMany({
        orderBy: { createdAt: "desc" },
        take: 100,
        include: {
          _count: { select: { generations: true, orders: true } },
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
