import { Role } from "@prisma/client";
import { ApplicationInbox } from "@/components/application-inbox";
import { requireRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatDate } from "@/lib/utils";

export default async function EmployerApplicationsPage() {
  const user = await requireRole(Role.EMPLOYER, "/employer/applications");
  const applications = await prisma.application.findMany({
    where: { job: { companyId: user.companyId! } },
    include: { candidate: true, job: true },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="container stack">
      <section className="pageHeader">
        <h1 className="pageTitle">投递收件箱</h1>
        <p className="sectionLead">优先处理新候选人，跨职位搜索并持续推进招聘流程。</p>
      </section>

      {applications.length ? (
        <ApplicationInbox
          showJob
          applications={applications.map((application) => ({
            id: application.id,
            jobId: application.jobId,
            jobTitle: application.job.title,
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
          <p className="muted">求职者投递已发布职位后，记录会出现在这里。</p>
        </section>
      )}
    </div>
  );
}
