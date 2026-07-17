import { JobStatus, Role } from "@prisma/client";
import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { jsonError } from "@/lib/http";
import { prisma } from "@/lib/prisma";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const user = await getCurrentUser();
  const job = await prisma.job.findUnique({
    where: { id },
    include: {
      company: true,
      _count: { select: { applications: true } },
    },
  });

  if (!job) return jsonError("职位不存在。", 404);

  const canView =
    job.status === JobStatus.PUBLISHED ||
    (user?.role === Role.EMPLOYER && user.companyId === job.companyId);

  if (!canView) return jsonError("职位不存在。", 404);

  return NextResponse.json(job);
}
