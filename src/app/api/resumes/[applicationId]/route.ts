import path from "node:path";
import { Role } from "@prisma/client";
import { getCurrentUser } from "@/lib/auth";
import { jsonError } from "@/lib/http";
import { prisma } from "@/lib/prisma";
import { readStoredFile } from "@/lib/storage";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ applicationId: string }> },
) {
  const user = await getCurrentUser();
  if (!user) return jsonError("请登录后查看简历文件。", 401);

  const { applicationId } = await params;
  const application = await prisma.application.findUnique({
    where: { id: applicationId },
    include: { job: true },
  });

  if (!application?.resumeFilePath) return jsonError("简历文件不存在。", 404);

  const canAccess =
    (user.role === Role.CANDIDATE && application.candidateId === user.id) ||
    (user.role === Role.EMPLOYER && application.job.companyId === user.companyId);

  if (!canAccess) return jsonError("你没有权限访问该简历文件。", 403);

  const buffer = await readStoredFile(application.resumeFilePath);
  const fileName = application.resumeOriginalName || path.basename(application.resumeFilePath);

  return new Response(buffer, {
    headers: {
      "Content-Type": application.resumeMimeType || "application/octet-stream",
      "Content-Disposition": `attachment; filename="${encodeURIComponent(fileName)}"`,
    },
  });
}
