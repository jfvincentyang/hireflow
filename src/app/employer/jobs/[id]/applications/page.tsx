import { Role } from "@prisma/client";
import { notFound } from "next/navigation";
import { ApplicationInbox } from "@/components/application-inbox";
import { requireRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatDate } from "@/lib/utils";

export default async function EmployerJobApplicationsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await requireRole(Role.EMPLOYER);
  const { id } = await params;
  const job = await prisma.job.findFirst({
    where: { id, companyId: user.companyId! },
    include: {
      applications: {
        include: { candidate: true },
        orderBy: { createdAt: "desc" },
      },
    },
  });

  if (!job) notFound();

  return (
    <div className="container stack">
      <section className="pageHeader">
        <h1 className="pageTitle">{job.title}</h1>
        <p className="sectionLead">查看并整理该职位收到的全部候选人投递。</p>
      </section>

      {job.applications.length ? (
        <ApplicationInbox
          applications={job.applications.map((application) => ({
            id: application.id,
            jobId: job.id,
            jobTitle: job.title,
            candidateName: application.candidate.name,
            candidateEmail: application.candidate.email,
            resumeText: application.resumeText,
            resumeFilePath: application.resumeFilePath,
            resumeOriginalName: application.resumeOriginalName,
            coverLetter: application.coverLetter,
            status: application.status,
            createdAt: application.createdAt.toISOString(),
            createdAtLabel: formatDate(application.createdAt),
          }))}
        />
      ) : (
        <section className="emptyState">
          <h2>暂时没有投递</h2>
          <p className="muted">该职位目前还没有收到简历。</p>
        </section>
      )}
    </div>
  );
}
