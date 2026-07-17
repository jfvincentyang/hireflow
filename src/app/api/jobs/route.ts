import { JobStatus } from "@prisma/client";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const jobs = await prisma.job.findMany({
    where: { status: JobStatus.PUBLISHED },
    include: {
      company: true,
      _count: { select: { applications: true } },
    },
    orderBy: [{ publishedAt: "desc" }, { createdAt: "desc" }],
  });

  return NextResponse.json(jobs);
}
