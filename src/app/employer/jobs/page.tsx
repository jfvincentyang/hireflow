import Link from "next/link";
import { Role } from "@prisma/client";
import { DeleteJobButton } from "@/components/forms/delete-job-button";
import { JobCard } from "@/components/job-card";
import { requireRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export default async function EmployerJobsPage() {
  const user = await requireRole(Role.EMPLOYER, "/employer/jobs");
  const jobs = await prisma.job.findMany({
    where: { companyId: user.companyId! },
    include: {
      company: true,
      _count: { select: { applications: true } },
    },
    orderBy: { updatedAt: "desc" },
  });

  return (
    <div className="container stack">
      <section className="pageHeader">
        <h1 className="pageTitle">职位管理</h1>
        <p className="sectionLead">创建、发布、关闭和编辑公司的招聘职位。</p>
        <Link className="button" href="/employer/jobs/new">
          发布新职位
        </Link>
      </section>

      {jobs.length ? (
        <section className="grid">
          {jobs.map((job) => (
            <article className="stack" key={job.id}>
              <JobCard job={job} showStatus />
              <div className="inlineActions">
                <Link className="buttonGhost" href={`/employer/jobs/${job.id}/edit`}>
                  编辑
                </Link>
                <Link className="buttonGhost" href={`/employer/jobs/${job.id}/applications`}>
                  查看投递
                </Link>
                <DeleteJobButton jobId={job.id} />
              </div>
            </article>
          ))}
        </section>
      ) : (
        <section className="emptyState">
          <h2>还没有职位</h2>
          <p className="muted">创建职位草稿或直接发布招聘职位。</p>
        </section>
      )}
    </div>
  );
}
