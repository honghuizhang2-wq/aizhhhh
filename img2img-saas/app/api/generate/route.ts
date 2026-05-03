import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { generateImg2Img, AVAILABLE_MODELS } from "@/lib/stability";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const action = searchParams.get("action");

    if (action === "credits") {
      const user = await requireAuth(request);
      return NextResponse.json({ credits: user.credits });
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
    const body = await request.json();

    const {
      image,
      prompt = "",
      strength = 0.7,
      model = "sd3.5-medium",
    } = body;

    if (!image) {
      return NextResponse.json(
        { error: "Image is required" },
        { status: 400 }
      );
    }

    // Check model cost
    const modelInfo = AVAILABLE_MODELS.find((m) => m.id === model);
    const cost = modelInfo?.costPerImage || 6;

    // Check credits
    if (user.credits < cost) {
      return NextResponse.json(
        {
          error: "Insufficient credits",
          required: cost,
          available: user.credits,
        },
        { status: 402 }
      );
    }

    // Create generation record
    const generation = await prisma.generation.create({
      data: {
        userId: user.id,
        model,
        prompt,
        strength,
        inputUrl: image.substring(0, 200) + "...", // store truncated for DB
        cost,
        status: "processing",
      },
    });

    // Deduct credits
    await prisma.user.update({
      where: { id: user.id },
      data: { credits: { decrement: cost } },
    });

    // Call Stability AI
    const result = await generateImg2Img({
      imageUrl: image,
      prompt,
      strength,
      model,
    });

    // Update generation record
    if (result.status === "completed" && result.outputUrl) {
      await prisma.generation.update({
        where: { id: generation.id },
        data: {
          status: "completed",
          outputUrl: result.outputUrl.substring(0, 200) + "...",
          externalId: result.id,
        },
      });

      // Get updated credits
      const updatedUser = await prisma.user.findUnique({
        where: { id: user.id },
      });

      return NextResponse.json({
        success: true,
        outputUrl: result.outputUrl,
        generationId: generation.id,
        remainingCredits: updatedUser?.credits || 0,
      });
    } else {
      // Failed — refund credits
      await prisma.generation.update({
        where: { id: generation.id },
        data: {
          status: "failed",
          error: result.error,
        },
      });

      await prisma.user.update({
        where: { id: user.id },
        data: { credits: { increment: cost } },
      });

      return NextResponse.json(
        { error: result.error || "Generation failed" },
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
