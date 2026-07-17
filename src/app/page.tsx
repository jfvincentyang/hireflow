import Link from "next/link";
import { JobStatus } from "@prisma/client";
import { JobCard } from "@/components/job-card";
import { prisma } from "@/lib/prisma";

export default async function Home() {
  const jobs = await prisma.job.findMany({
    where: { status: JobStatus.PUBLISHED },
    include: {
      company: true,
      _count: { select: { applications: true } },
    },
    orderBy: [{ publishedAt: "desc" }, { createdAt: "desc" }],
  });

  return (
    <div className="container stack">
      <section className="pageHeader">
        <div className="cluster">
          <Link className="button" href="/employer/jobs/new">
            发布职位
          </Link>
          <Link className="buttonSecondary" href="/my/applications">
            我的投递
          </Link>
        </div>
        <h1 className="pageTitle">正在招聘的职位</h1>
        <p className="sectionLead">
          浏览最新岗位，查看职位详情，登录后即可投递简历。
        </p>
      </section>

      {jobs.length ? (
        <section className="grid">
          {jobs.map((job) => (
            <JobCard key={job.id} job={job} />
          ))}
        </section>
      ) : (
        <section className="emptyState">
          <h2>暂时没有在招职位</h2>
          <p className="muted">企业用户可以登录工作台发布第一个职位。</p>
        </section>
      )}
    </div>
  );
}
