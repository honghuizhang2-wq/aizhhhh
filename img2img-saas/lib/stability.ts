import { v4 as uuidv4 } from "uuid";

const STABILITY_API_KEY = process.env.STABILITY_API_KEY!;
const STABILITY_BASE = "https://api.stability.ai/v2beta";

export interface Img2ImgParams {
  imageUrl: string; // base64 or URL
  prompt?: string;
  strength?: number; // 0.0 - 1.0, how much to change
  model?: string;
  style?: string;
}

export interface GenerationResult {
  id: string;
  status: "pending" | "completed" | "failed";
  outputUrl?: string;
  error?: string;
}

// Available models
export const AVAILABLE_MODELS = [
  {
    id: "sd3.5-medium",
    name: "SD3.5 Medium",
    costPerImage: 4, // credits
    description: "Fast, good quality",
  },
  {
    id: "sd3.5-large",
    name: "SD3.5 Large",
    costPerImage: 6,
    description: "Best quality, slower",
  },
  {
    id: "sd3.5-large-turbo",
    name: "SD3.5 Large Turbo",
    costPerImage: 4,
    description: "Fast + high quality",
  },
];

export const STYLE_PRESETS = [
  { id: "none", name: "None", prompt: "" },
  { id: "anime", name: "Anime", prompt: "anime style, vibrant colors" },
  { id: "oil-painting", name: "Oil Painting", prompt: "oil painting style, rich textures" },
  { id: "watercolor", name: "Watercolor", prompt: "watercolor painting, soft edges" },
  { id: "cyberpunk", name: "Cyberpunk", prompt: "cyberpunk style, neon lights, futuristic" },
  { id: "pixel-art", name: "Pixel Art", prompt: "pixel art style, retro game" },
  { id: "sketch", name: "Sketch", prompt: "pencil sketch, black and white" },
  { id: "3d-render", name: "3D Render", prompt: "3D rendered, octane render, detailed" },
];

export async function generateImg2Img(
  params: Img2ImgParams
): Promise<GenerationResult> {
  const {
    imageUrl,
    prompt = "",
    strength = 0.7,
    model = "sd3.5-medium",
  } = params;

  try {
    // Convert base64 data URL to blob if needed
    let imageBlob: Blob;

    if (imageUrl.startsWith("data:")) {
      const base64Data = imageUrl.split(",")[1];
      const buffer = Buffer.from(base64Data, "base64");
      imageBlob = new Blob([buffer], { type: "image/png" });
    } else {
      const response = await fetch(imageUrl);
      imageBlob = await response.blob();
    }

    const formData = new FormData();
    formData.append("image", imageBlob, "input.png");
    formData.append("prompt", prompt || "transform this image");
    formData.append("strength", String(strength));
    formData.append("output_format", "png");

    const response = await fetch(
      `${STABILITY_BASE}/stable-image/generate/sd3`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${STABILITY_API_KEY}`,
          Accept: "application/json",
        },
        body: formData,
      }
    );

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`Stability API error (${response.status}): ${error}`);
    }

    const data = await response.json();

    if (data.image) {
      return {
        id: uuidv4(),
        status: "completed",
        outputUrl: `data:image/png;base64,${data.image}`,
      };
    }

    return {
      id: uuidv4(),
      status: "failed",
      error: "No image returned from API",
    };
  } catch (error: any) {
    return {
      id: uuidv4(),
      status: "failed",
      error: error.message || "Unknown error",
    };
  }
}

export async function generateImg2ImgAsync(
  params: Img2ImgParams
): Promise<GenerationResult> {
  const {
    imageUrl,
    prompt = "",
    strength = 0.7,
    model = "sd3.5-medium",
  } = params;

  try {
    let imageBlob: Blob;

    if (imageUrl.startsWith("data:")) {
      const base64Data = imageUrl.split(",")[1];
      const buffer = Buffer.from(base64Data, "base64");
      imageBlob = new Blob([buffer], { type: "image/png" });
    } else {
      const response = await fetch(imageUrl);
      imageBlob = await response.blob();
    }

    const formData = new FormData();
    formData.append("image", imageBlob, "input.png");
    formData.append("prompt", prompt || "transform this image");
    formData.append("strength", String(strength));
    formData.append("output_format", "png");

    const response = await fetch(
      `${STABILITY_BASE}/stable-image/generate/sd3`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${STABILITY_API_KEY}`,
          Accept: "application/json",
        },
        body: formData,
      }
    );

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`Stability API error (${response.status}): ${error}`);
    }

    const data = await response.json();

    if (data.image) {
      return {
        id: uuidv4(),
        status: "completed",
        outputUrl: `data:image/png;base64,${data.image}`,
      };
    }

    // If async (returns generation_id)
    if (data.id) {
      return {
        id: data.id,
        status: "pending",
      };
    }

    return {
      id: uuidv4(),
      status: "failed",
      error: "Unexpected response format",
    };
  } catch (error: any) {
    return {
      id: uuidv4(),
      status: "failed",
      error: error.message || "Unknown error",
    };
  }
}

export async function checkGenerationStatus(
  generationId: string
): Promise<GenerationResult> {
  const response = await fetch(
    `${STABILITY_BASE}/stable-image/result/${generationId}`,
    {
      headers: {
        Authorization: `Bearer ${STABILITY_API_KEY}`,
        Accept: "application/json",
      },
    }
  );

  if (response.status === 200) {
    const data = await response.json();
    return {
      id: generationId,
      status: "completed",
      outputUrl: data.image
        ? `data:image/png;base64,${data.image}`
        : undefined,
    };
  }

  if (response.status === 202) {
    return { id: generationId, status: "pending" };
  }

  const error = await response.text();
  return {
    id: generationId,
    status: "failed",
    error: `Status check failed: ${error}`,
  };
}
