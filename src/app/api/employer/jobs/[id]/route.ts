import { JobStatus, Role } from "@prisma/client";
import { NextResponse } from "next/server";
import { requireRole } from "@/lib/auth";
import { jsonError } from "@/lib/http";
import { prisma } from "@/lib/prisma";
import { toIntOrNull } from "@/lib/utils";
import { jobInputSchema } from "@/lib/validation";

function parseJobPayload(body: Record<string, unknown>) {
  return jobInputSchema.safeParse({
    title: String(body.title || ""),
    location: String(body.location || ""),
    employmentType: String(body.employmentType || ""),
    salaryMin: toIntOrNull(typeof body.salaryMin === "string" ? body.salaryMin : null),
    salaryMax: toIntOrNull(typeof body.salaryMax === "string" ? body.salaryMax : null),
    description: String(body.description || ""),
    status: String(body.status || "DRAFT"),
  });
}

async function findOwnedJob(id: string, companyId: string) {
  return prisma.job.findFirst({ where: { id, companyId } });
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const user = await requireRole(Role.EMPLOYER);
  const { id } = await params;
  const job = await findOwnedJob(id, user.companyId!);

  if (!job) return jsonError("职位不存在。", 404);
  return NextResponse.json(job);
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const user = await requireRole(Role.EMPLOYER);
  const { id } = await params;
  const existing = await findOwnedJob(id, user.companyId!);

  if (!existing) return jsonError("职位不存在。", 404);

  const body = (await request.json()) as Record<string, unknown>;
  const parsed = parseJobPayload(body);

  if (!parsed.success) {
    return jsonError(parsed.error.issues[0]?.message || "请完整填写有效的职位信息。");
  }

  const job = await prisma.job.update({
    where: { id: existing.id },
    data: {
      ...parsed.data,
      publishedAt:
        parsed.data.status === JobStatus.PUBLISHED
          ? existing.publishedAt ?? new Date()
          : existing.publishedAt,
    },
  });

  return NextResponse.json(job);
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const user = await requireRole(Role.EMPLOYER);
  const { id } = await params;
  const existing = await findOwnedJob(id, user.companyId!);

  if (!existing) return jsonError("职位不存在。", 404);

  await prisma.job.delete({ where: { id: existing.id } });
  return NextResponse.json({ ok: true });
}
