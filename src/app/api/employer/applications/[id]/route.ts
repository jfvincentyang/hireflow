import { Role } from "@prisma/client";
import { NextResponse } from "next/server";
import { requireRole } from "@/lib/auth";
import { jsonError } from "@/lib/http";
import { prisma } from "@/lib/prisma";
import { applicationStatusSchema } from "@/lib/validation";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const user = await requireRole(Role.EMPLOYER);
  const { id } = await params;
  const parsed = applicationStatusSchema.safeParse(await request.json());

  if (!parsed.success) {
    return jsonError("投递状态无效。");
  }

  const application = await prisma.application.findFirst({
    where: { id, job: { companyId: user.companyId! } },
  });

  if (!application) return jsonError("投递记录不存在。", 404);

  const updated = await prisma.application.update({
    where: { id: application.id },
    data: { status: parsed.data.status },
  });

  return NextResponse.json(updated);
}
