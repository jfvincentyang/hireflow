import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const [companies, jobs, applications] = await Promise.all([
    prisma.company.count(),
    prisma.job.count(),
    prisma.application.count(),
  ]);

  return NextResponse.json({
    ok: true,
    companies,
    jobs,
    applications,
    timestamp: new Date().toISOString(),
  });
}
