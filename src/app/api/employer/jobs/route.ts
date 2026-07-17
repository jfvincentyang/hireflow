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

export async function GET() {
  const user = await requireRole(Role.EMPLOYER);
  const jobs = await prisma.job.findMany({
    where: { companyId: user.companyId! },
    include: { _count: { select: { applications: true } } },
    orderBy: { updatedAt: "desc" },
  });

  return NextResponse.json(jobs);
}

export async function POST(request: Request) {
  const user = await requireRole(Role.EMPLOYER);
  const body = (await request.json()) as Record<string, unknown>;
  const parsed = parseJobPayload(body);

  if (!parsed.success) {
    return jsonError(parsed.error.issues[0]?.message || "请完整填写有效的职位信息。");
  }

  const job = await prisma.job.create({
    data: {
      companyId: user.companyId!,
      ...parsed.data,
      publishedAt: parsed.data.status === JobStatus.PUBLISHED ? new Date() : null,
    },
  });

  return NextResponse.json(job, { status: 201 });
}
