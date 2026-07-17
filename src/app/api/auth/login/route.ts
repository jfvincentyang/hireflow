import bcrypt from "bcryptjs";
import { Role } from "@prisma/client";
import { NextResponse } from "next/server";
import { createSession } from "@/lib/auth";
import { jsonError } from "@/lib/http";
import { prisma } from "@/lib/prisma";
import { loginSchema } from "@/lib/validation";

export async function POST(request: Request) {
  const body = await request.json();
  const parsed = loginSchema.safeParse(body);

  if (!parsed.success) {
    return jsonError("请输入有效的邮箱和至少 8 位密码。");
  }

  const user = await prisma.user.findUnique({
    where: { email: parsed.data.email.toLowerCase() },
  });

  if (!user) return jsonError("邮箱或密码错误。", 401);

  const isValidPassword = await bcrypt.compare(parsed.data.password, user.passwordHash);
  if (!isValidPassword) return jsonError("邮箱或密码错误。", 401);

  await createSession(user.id);

  const nextPath =
    typeof body.nextPath === "string" && body.nextPath.startsWith("/")
      ? body.nextPath
      : user.role === Role.EMPLOYER
        ? "/employer"
        : "/my/applications";

  return NextResponse.json({ redirectTo: nextPath });
}
