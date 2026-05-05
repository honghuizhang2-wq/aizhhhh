// Cloudflare Workers AI — 免费 img2img (Stable Diffusion)
// 免费额度: 10,000 neurons/天，够用约 100+ 张图

const CF_ACCOUNT_ID = process.env.CLOUDFLARE_ACCOUNT_ID!;
const CF_API_TOKEN = process.env.CLOUDFLARE_API_TOKEN!;

export interface Img2ImgParams {
  imageUrl: string; // base64 data URL 或远程 URL
  prompt?: string;
  strength?: number; // 0.0 - 1.0
  model?: string;
  style?: string;
}

export interface GenerationResult {
  id: string;
  status: "completed" | "failed";
  outputUrl?: string; // data:image/png;base64,...
  error?: string;
}

// 可用模型（Workers AI 免费支持的）
export const AVAILABLE_MODELS = [
  {
    id: "img2img",
    name: "Stable Diffusion v1.5",
    costPerImage: 1,
    description: "快速、免费，适合大多数场景",
    model: "@cf/runwayml/stable-diffusion-v1-5-img2img",
  },
  {
    id: "txt2img",
    name: "SDXL Base 1.0",
    costPerImage: 1,
    description: "更高质量，文生图",
    model: "@cf/stabilityai/stable-diffusion-xl-base-1.0",
  },
];

export const STYLE_PRESETS = [
  { id: "none", name: "无风格", prompt: "" },
  { id: "anime", name: "动漫", prompt: "anime style, vibrant colors, detailed illustration" },
  { id: "oil-painting", name: "油画", prompt: "oil painting style, rich textures, classical art" },
  { id: "watercolor", name: "水彩", prompt: "watercolor painting, soft edges, artistic" },
  { id: "cyberpunk", name: "赛博朋克", prompt: "cyberpunk style, neon lights, futuristic city" },
  { id: "pixel-art", name: "像素风", prompt: "pixel art style, retro game, 16-bit" },
  { id: "sketch", name: "素描", prompt: "pencil sketch, black and white, detailed drawing" },
  { id: "3d-render", name: "3D 渲染", prompt: "3D rendered, octane render, detailed, cinematic" },
];

export async function generateImg2Img(
  params: Img2ImgParams
): Promise<GenerationResult> {
  const {
    imageUrl,
    prompt = "transform this image",
    strength = 0.7,
    model = "img2img",
  } = params;

  const modelInfo = AVAILABLE_MODELS.find((m) => m.id === model);

  try {
    if (model === "txt2img") {
      return await generateTxt2Img(prompt, modelInfo!.model);
    }

    // img2img 模式
    let imageBuffer: Buffer;

    if (imageUrl.startsWith("data:")) {
      const base64Data = imageUrl.split(",")[1];
      imageBuffer = Buffer.from(base64Data, "base64");
    } else {
      const resp = await fetch(imageUrl);
      const arrayBuffer = await resp.arrayBuffer();
      imageBuffer = Buffer.from(arrayBuffer);
    }

    // Workers AI img2img 接受 multipart form
    const formData = new FormData();
    formData.append("prompt", prompt);
    formData.append("image", new Blob([imageBuffer], { type: "image/png" }), "input.png");
    formData.append("strength", String(strength));
    formData.append("num_steps", "20");

    const response = await fetch(
      `https://api.cloudflare.com/client/v4/accounts/${CF_ACCOUNT_ID}/ai/run/${modelInfo!.model}`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${CF_API_TOKEN}`,
        },
        body: formData,
      }
    );

    if (!response.ok) {
      const errText = await response.text();
      throw new Error(`Cloudflare AI error (${response.status}): ${errText}`);
    }

    // Workers AI 直接返回图片二进制
    const contentType = response.headers.get("content-type") || "";

    if (contentType.includes("image")) {
      const arrayBuffer = await response.arrayBuffer();
      const base64 = Buffer.from(arrayBuffer).toString("base64");
      return {
        id: crypto.randomUUID(),
        status: "completed",
        outputUrl: `data:image/png;base64,${base64}`,
      };
    }

    // 如果返回 JSON（某些模型）
    const data = await response.json();
    if (data.result?.image) {
      return {
        id: crypto.randomUUID(),
        status: "completed",
        outputUrl: `data:image/png;base64,${data.result.image}`,
      };
    }

    throw new Error("Unexpected response format from Cloudflare AI");
  } catch (error: any) {
    return {
      id: crypto.randomUUID(),
      status: "failed",
      error: error.message || "Unknown error",
    };
  }
}

async function generateTxt2Img(
  prompt: string,
  modelPath: string
): Promise<GenerationResult> {
  try {
    const response = await fetch(
      `https://api.cloudflare.com/client/v4/accounts/${CF_ACCOUNT_ID}/ai/run/${modelPath}`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${CF_API_TOKEN}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          prompt,
          num_steps: 20,
        }),
      }
    );

    if (!response.ok) {
      const errText = await response.text();
      throw new Error(`Cloudflare AI error (${response.status}): ${errText}`);
    }

    const contentType = response.headers.get("content-type") || "";

    if (contentType.includes("image")) {
      const arrayBuffer = await response.arrayBuffer();
      const base64 = Buffer.from(arrayBuffer).toString("base64");
      return {
        id: crypto.randomUUID(),
        status: "completed",
        outputUrl: `data:image/png;base64,${base64}`,
      };
    }

    const data = await response.json();
    if (data.result?.image) {
      return {
        id: crypto.randomUUID(),
        status: "completed",
        outputUrl: `data:image/png;base64,${data.result.image}`,
      };
    }

    throw new Error("Unexpected response format");
  } catch (error: any) {
    return {
      id: crypto.randomUUID(),
      status: "failed",
      error: error.message || "Unknown error",
    };
  }
}
