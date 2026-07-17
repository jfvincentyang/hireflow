import { Role } from "@prisma/client";
import { NextResponse } from "next/server";
import { requireRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const user = await requireRole(Role.CANDIDATE);
  const applications = await prisma.application.findMany({
    where: { candidateId: user.id },
    include: { job: { include: { company: true } } },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json(applications);
}
