import { JobStatus, Role } from "@prisma/client";
import { NextResponse } from "next/server";
import { requireRole } from "@/lib/auth";
import { jsonError } from "@/lib/http";
import { prisma } from "@/lib/prisma";
import { saveResumeFile } from "@/lib/storage";

const MAX_FILE_SIZE = 5 * 1024 * 1024;

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const user = await requireRole(Role.CANDIDATE);
  const { id } = await params;
  const job = await prisma.job.findUnique({ where: { id } });

  if (!job || job.status !== JobStatus.PUBLISHED) {
    return jsonError("该职位当前不接受投递。", 404);
  }

  const existing = await prisma.application.findUnique({
    where: { jobId_candidateId: { jobId: id, candidateId: user.id } },
  });
  if (existing) return jsonError("你已经投递过该职位。", 409);

  const formData = await request.formData();
  const resumeText = String(formData.get("resumeText") || "").trim();
  const coverLetter = String(formData.get("coverLetter") || "").trim();
  const resumeFile = formData.get("resumeFile");

  if (!resumeText && !(resumeFile instanceof File && resumeFile.size > 0)) {
    return jsonError("请填写简历内容或上传简历文件后再投递。");
  }

  if (resumeFile instanceof File && resumeFile.size > MAX_FILE_SIZE) {
    return jsonError("简历文件不能超过 5MB。");
  }

  const storedFile =
    resumeFile instanceof File && resumeFile.size > 0 ? await saveResumeFile(resumeFile) : null;

  await prisma.application.create({
    data: {
      jobId: id,
      candidateId: user.id,
      resumeText: resumeText || null,
      coverLetter: coverLetter || null,
      resumeFilePath: storedFile?.relativePath || null,
      resumeOriginalName: storedFile?.originalName || null,
      resumeMimeType: storedFile?.mimeType || null,
    },
  });

  return NextResponse.json({ message: "投递成功。" }, { status: 201 });
}
