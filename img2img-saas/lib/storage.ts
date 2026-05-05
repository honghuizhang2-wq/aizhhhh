import { getSupabaseAdmin } from "./supabase";
import { v4 as uuidv4 } from "uuid";

const BUCKET = "images"; // 与 README 和 .env.example 中说明的 bucket 名称一致

let bucketEnsured = false;

// 确保存储桶存在（只在首次调用时检查）
async function ensureBucket() {
  if (bucketEnsured) return;
  const supabase = getSupabaseAdmin();
  const { data: buckets } = await supabase.storage.listBuckets();
  const exists = buckets?.some((b) => b.name === BUCKET);
  if (!exists) {
    const { error } = await supabase.storage.createBucket(BUCKET, {
      public: true,
      fileSizeLimit: 10 * 1024 * 1024, // 10MB
      allowedMimeTypes: ["image/png", "image/jpeg", "image/webp"],
    });
    if (error) {
      console.error("Failed to create storage bucket:", error.message);
      // 不阻断流程，bucket 可能已由手动创建
    }
  }
  bucketEnsured = true;
}

// 上传图片到 Supabase Storage，返回公开 URL
export async function uploadImage(
  dataUrl: string,
  userId: string
): Promise<string> {
  await ensureBucket();
  const supabase = getSupabaseAdmin();

  // 解析 data URL（支持 image/jpeg, image/png, image/webp 等）
  const match = dataUrl.match(/^data:image\/([\w+]+);base64,(.+)$/s);
  if (!match) throw new Error("Invalid data URL: expected data:image/*;base64,...");

  const rawExt = match[1].toLowerCase();
  const extMap: Record<string, string> = {
    jpeg: "jpg",
    jpg: "jpg",
    png: "png",
    webp: "webp",
    gif: "gif",
  };
  const ext = extMap[rawExt] || "png";
  const buffer = Buffer.from(match[2], "base64");

  if (buffer.length === 0) {
    throw new Error("Empty image data");
  }

  const path = `${userId}/${uuidv4()}.${ext}`;

  const { error } = await supabase.storage
    .from(BUCKET)
    .upload(path, buffer, {
      contentType: `image/${ext}`,
      upsert: false,
    });

  if (error) throw new Error(`Upload failed: ${error.message}`);

  const { data } = supabase.storage.from(BUCKET).getPublicUrl(path);
  return data.publicUrl;
}
