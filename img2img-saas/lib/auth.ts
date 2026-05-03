import { supabase, getSupabaseAdmin } from "./supabase";
import { prisma } from "./prisma";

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

  // Get or create user in our database
  let dbUser = await prisma.user.findUnique({
    where: { email: user.email! },
  });

  if (!dbUser) {
    dbUser = await prisma.user.create({
      data: {
        id: user.id,
        email: user.email!,
        credits: 10, // 10 free credits for new users
      },
    });
  }

  return dbUser;
}

export function requireAuth(request: Request) {
  return getCurrentUser(request).then((user) => {
    if (!user) {
      throw new Error("Unauthorized");
    }
    return user;
  });
}
