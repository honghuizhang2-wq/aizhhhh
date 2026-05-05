import { NextRequest, NextResponse } from "next/server";
import { requireAuth, getTodayUsage, recordUsage, hasQuota, DAILY_FREE_LIMIT } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { generateImg2Img, AVAILABLE_MODELS } from "@/lib/cloudflare-ai";
import { uploadImage } from "@/lib/storage";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const action = searchParams.get("action");

    if (action === "quota") {
      const user = await requireAuth(request);
      const used = await getTodayUsage(user.id);
      return NextResponse.json({
        used,
        limit: DAILY_FREE_LIMIT,
        remaining: DAILY_FREE_LIMIT - used,
      });
    }

    if (action === "history") {
      const user = await requireAuth(request);
      const generations = await prisma.generation.findMany({
        where: { userId: user.id },
        orderBy: { createdAt: "desc" },
        take: 50,
      });
      return NextResponse.json({ generations });
    }

    return NextResponse.json({ error: "Unknown action" }, { status: 400 });
  } catch (error: any) {
    if (error.message === "Unauthorized") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    console.error("GET /api/generate error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await requireAuth(request);

    // 检查每日额度
    const canGenerate = await hasQuota(user.id);
    if (!canGenerate) {
      const used = await getTodayUsage(user.id);
      return NextResponse.json(
        {
          error: "今日免费额度已用完",
          used,
          limit: DAILY_FREE_LIMIT,
          resetTime: "明天 00:00 重置",
        },
        { status: 429 }
      );
    }

    const body = await request.json();
    const {
      image,
      prompt = "",
      strength = 0.7,
      model = "img2img",
    } = body;

    if (!image) {
      return NextResponse.json(
        { error: "请上传图片" },
        { status: 400 }
      );
    }

    // 校验图片大小（base64 约 10MB）
    if (image.length > 14_000_000) {
      // base64 编码后约比原始大 33%
      return NextResponse.json(
        { error: "图片大小不能超过 10MB" },
        { status: 400 }
      );
    }

    const modelInfo = AVAILABLE_MODELS.find((m) => m.id === model);

    // 创建生成记录
    const generation = await prisma.generation.create({
      data: {
        userId: user.id,
        model,
        prompt,
        strength,
        inputUrl: "pending", // 稍后更新为 Storage URL
        cost: 1,
        status: "processing",
      },
    });

    // 记录今日使用（提前记录，失败时回退）
    const today = new Date().toISOString().split("T")[0];
    await recordUsage(user.id);

    // 上传原图到 Supabase Storage
    let inputStorageUrl: string;
    try {
      inputStorageUrl = await uploadImage(image, user.id);
    } catch (e) {
      inputStorageUrl = image.substring(0, 200); // 降级：存截断的 base64
    }

    // 调用 Cloudflare AI 生成图片
    const result = await generateImg2Img({
      imageUrl: image,
      prompt,
      strength,
      model,
    });

    if (result.status === "completed" && result.outputUrl) {
      // 上传结果图到 Storage
      let outputStorageUrl: string;
      try {
        outputStorageUrl = await uploadImage(result.outputUrl, user.id);
      } catch {
        outputStorageUrl = result.outputUrl; // 降级：返回 base64
      }

      await prisma.generation.update({
        where: { id: generation.id },
        data: {
          status: "completed",
          inputUrl: inputStorageUrl,
          outputUrl: outputStorageUrl,
        },
      });

      const used = await getTodayUsage(user.id);

      return NextResponse.json({
        success: true,
        outputUrl: outputStorageUrl,
        generationId: generation.id,
        used,
        limit: DAILY_FREE_LIMIT,
        remaining: DAILY_FREE_LIMIT - used,
      });
    } else {
      // 失败 — 回退使用次数
      await prisma.generation.update({
        where: { id: generation.id },
        data: {
          status: "failed",
          error: result.error,
          inputUrl: inputStorageUrl,
        },
      });

      // 回退今日使用次数（确保记录存在才递减）
      try {
        const existing = await prisma.dailyUsage.findUnique({
          where: { userId_date: { userId: user.id, date: today } },
        });
        if (existing && existing.count > 0) {
          await prisma.dailyUsage.update({
            where: { userId_date: { userId: user.id, date: today } },
            data: { count: { decrement: 1 } },
          });
        }
      } catch (rollbackErr) {
        console.error("Failed to rollback daily usage:", rollbackErr);
      }

      return NextResponse.json(
        { error: result.error || "生成失败，请重试" },
        { status: 500 }
      );
    }
  } catch (error: any) {
    if (error.message === "Unauthorized") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    console.error("POST /api/generate error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
