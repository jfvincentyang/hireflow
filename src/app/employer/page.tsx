import Link from "next/link";
import { JobStatus, Role } from "@prisma/client";
import { StatusPill } from "@/components/status-pill";
import { requireRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatDate } from "@/lib/utils";

export default async function EmployerDashboardPage() {
  const user = await requireRole(Role.EMPLOYER, "/employer");
  const companyId = user.companyId!;

  const [totalJobs, publishedJobs, totalApplications, recentApplications] = await Promise.all([
    prisma.job.count({ where: { companyId } }),
    prisma.job.count({ where: { companyId, status: JobStatus.PUBLISHED } }),
    prisma.application.count({ where: { job: { companyId } } }),
    prisma.application.findMany({
      where: { job: { companyId } },
      include: { candidate: true, job: true },
      orderBy: { createdAt: "desc" },
      take: 5,
    }),
  ]);

  return (
    <div className="container stack">
      <section className="pageHeader">
        <h1 className="pageTitle">{user.company?.name} 工作台</h1>
        <p className="sectionLead">集中管理招聘职位和候选人投递。</p>
        <div className="cluster">
          <Link className="button" href="/employer/jobs/new">
            发布新职位
          </Link>
          <Link className="buttonSecondary" href="/employer/applications">
            投递收件箱
          </Link>
        </div>
      </section>

      <section className="grid gridThree">
        <article className="panel">
          <p className="statValue">{totalJobs}</p>
          <p>全部职位</p>
        </article>
        <article className="panel">
          <p className="statValue">{publishedJobs}</p>
          <p>招聘中职位</p>
        </article>
        <article className="panel">
          <p className="statValue">{totalApplications}</p>
          <p>收到的投递</p>
        </article>
      </section>

      <section className="panel stack">
        <h2 className="sectionTitle">最近投递</h2>
        {recentApplications.length ? (
          recentApplications.map((application) => (
            <div key={application.id} className="infoItem">
              <strong>
                {application.candidate.name} 投递了 {application.job.title}
              </strong>
              <div className="cluster">
                <StatusPill status={application.status} />
                <span className="muted">{formatDate(application.createdAt)}</span>
              </div>
            </div>
          ))
        ) : (
            <p className="muted">暂时没有收到投递。</p>
        )}
      </section>
    </div>
  );
}
