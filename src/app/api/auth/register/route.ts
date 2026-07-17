import bcrypt from "bcryptjs";
import { Role } from "@prisma/client";
import { NextResponse } from "next/server";
import { createSession } from "@/lib/auth";
import { jsonError } from "@/lib/http";
import { prisma } from "@/lib/prisma";
import { slugify } from "@/lib/utils";
import { candidateRegisterSchema, employerRegisterSchema } from "@/lib/validation";

async function uniqueCompanySlug(name: string) {
  const base = slugify(name) || "company";
  let slug = base;
  let index = 1;

  while (await prisma.company.findUnique({ where: { slug } })) {
    slug = `${base}-${index}`;
    index += 1;
  }

  return slug;
}

export async function POST(request: Request) {
  const body = await request.json();

  if (body.role === Role.EMPLOYER) {
    const parsed = employerRegisterSchema.safeParse(body);
    if (!parsed.success) {
      return jsonError("请完整填写有效的企业注册信息。");
    }

    const existing = await prisma.user.findUnique({
      where: { email: parsed.data.email.toLowerCase() },
    });
    if (existing) return jsonError("该邮箱已注册。", 409);

    const passwordHash = await bcrypt.hash(parsed.data.password, 10);
    const slug = await uniqueCompanySlug(parsed.data.companyName);
    const user = await prisma.$transaction(async (tx) => {
      const company = await tx.company.create({
        data: {
          name: parsed.data.companyName,
          slug,
          website: parsed.data.companyWebsite || null,
          description: parsed.data.companyDescription || null,
        },
      });

      return tx.user.create({
        data: {
          email: parsed.data.email.toLowerCase(),
          passwordHash,
          role: Role.EMPLOYER,
          name: parsed.data.name,
          companyId: company.id,
        },
      });
    });

    await createSession(user.id);
    return NextResponse.json({ redirectTo: "/employer" }, { status: 201 });
  }

  const parsed = candidateRegisterSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError("请填写有效的姓名、邮箱和至少 8 位密码。");
  }

  const existing = await prisma.user.findUnique({
    where: { email: parsed.data.email.toLowerCase() },
  });
  if (existing) return jsonError("该邮箱已注册。", 409);

  const passwordHash = await bcrypt.hash(parsed.data.password, 10);
  const user = await prisma.user.create({
    data: {
      email: parsed.data.email.toLowerCase(),
      passwordHash,
      role: Role.CANDIDATE,
      name: parsed.data.name,
    },
  });

  await createSession(user.id);
  return NextResponse.json({ redirectTo: "/my/applications" }, { status: 201 });
}
