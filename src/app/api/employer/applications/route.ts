import { Role } from "@prisma/client";
import { NextResponse } from "next/server";
import { requireRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(request: Request) {
  const user = await requireRole(Role.EMPLOYER);
  const { searchParams } = new URL(request.url);
  const jobId = searchParams.get("jobId");

  const applications = await prisma.application.findMany({
    where: {
      job: {
        companyId: user.companyId!,
        ...(jobId ? { id: jobId } : {}),
      },
    },
    include: { candidate: true, job: true },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json(applications);
}
