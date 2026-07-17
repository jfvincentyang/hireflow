import Link from "next/link";
import { Role } from "@prisma/client";
import { StatusPill } from "@/components/status-pill";
import { requireRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatDate } from "@/lib/utils";

export default async function MyApplicationsPage() {
  const user = await requireRole(Role.CANDIDATE, "/my/applications");
  const applications = await prisma.application.findMany({
    where: { candidateId: user.id },
    include: { job: { include: { company: true } } },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="container stack">
      <section className="pageHeader">
        <h1 className="pageTitle">我的投递</h1>
        <p className="sectionLead">查看已投递职位及企业处理进度。</p>
      </section>
      {applications.length ? (
        <section className="panel tableWrap">
          <table className="table">
            <thead>
              <tr>
                <th>职位</th>
                <th>公司</th>
                <th>投递时间</th>
                <th>状态</th>
              </tr>
            </thead>
            <tbody>
              {applications.map((application) => (
                <tr key={application.id}>
                  <td>
                    <Link className="linkButton" href={`/jobs/${application.jobId}`}>
                      {application.job.title}
                    </Link>
                  </td>
                  <td>{application.job.company.name}</td>
                  <td>{formatDate(application.createdAt)}</td>
                  <td>
                    <StatusPill status={application.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      ) : (
        <section className="emptyState">
          <h2>还没有投递记录</h2>
          <p className="muted">前往职位列表，选择合适的职位投递简历。</p>
        </section>
      )}
    </div>
  );
}
