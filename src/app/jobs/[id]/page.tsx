import Link from "next/link";
import { JobStatus, Role } from "@prisma/client";
import { notFound } from "next/navigation";
import { ApplicationForm } from "@/components/forms/application-form";
import { StatusPill } from "@/components/status-pill";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatDate, formatSalaryRange } from "@/lib/utils";

export default async function JobDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const user = await getCurrentUser();
  const job = await prisma.job.findUnique({
    where: { id },
    include: {
      company: true,
      _count: { select: { applications: true } },
    },
  });

  if (!job) notFound();

  const ownsJob = user?.role === Role.EMPLOYER && user.companyId === job.companyId;
  if (job.status !== JobStatus.PUBLISHED && !ownsJob) notFound();

  const existingApplication =
    user?.role === Role.CANDIDATE
      ? await prisma.application.findUnique({
          where: { jobId_candidateId: { jobId: job.id, candidateId: user.id } },
        })
      : null;

  return (
    <div className="container stack">
      <section className="pageHeader">
        <div className="pillRow">
          <StatusPill status={job.status} />
          <span className="muted">{job.company.name}</span>
        </div>
        <h1 className="pageTitle">{job.title}</h1>
        <div className="infoGrid">
          <div className="infoItem">
            <span className="infoLabel">工作地点</span>
            <strong>{job.location}</strong>
          </div>
          <div className="infoItem">
            <span className="infoLabel">职位类型</span>
            <strong>{job.employmentType}</strong>
          </div>
          <div className="infoItem">
            <span className="infoLabel">薪资</span>
            <strong>{formatSalaryRange(job.salaryMin, job.salaryMax)}</strong>
          </div>
          <div className="infoItem">
            <span className="infoLabel">发布时间</span>
            <strong>{job.publishedAt ? formatDate(job.publishedAt) : "尚未发布"}</strong>
          </div>
        </div>
      </section>

      <div className="grid gridTwo">
        <section className="panel stack">
          <div>
            <p className="eyebrow">职位详情</p>
            <h2 className="sectionTitle">职位描述</h2>
          </div>
          <p className="prose">{job.description}</p>
          <div className="infoGrid">
            <div className="infoItem">
              <span className="infoLabel">招聘公司</span>
              <strong>{job.company.name}</strong>
            </div>
            <div className="infoItem">
              <span className="infoLabel">已投递</span>
              <strong>{job._count.applications} 人</strong>
            </div>
          </div>
        </section>

        <section className="stack">
          {user?.role === Role.CANDIDATE ? (
            existingApplication ? (
              <div className="panel stack">
                <h2 className="sectionTitle">已投递该职位</h2>
                <p className="muted">你已经投递过该职位，可以前往投递记录查看进度。</p>
                <Link className="button" href="/my/applications">
                  查看投递进度
                </Link>
              </div>
            ) : (
              <ApplicationForm jobId={job.id} />
            )
          ) : ownsJob ? (
            <div className="panel stack">
              <h2 className="sectionTitle">企业管理</h2>
              <Link className="button" href={`/employer/jobs/${job.id}/edit`}>
                编辑职位
              </Link>
              <Link className="buttonSecondary" href={`/employer/jobs/${job.id}/applications`}>
                查看投递
              </Link>
            </div>
          ) : (
            <div className="panel stack">
              <h2 className="sectionTitle">申请该职位</h2>
              <p className="muted">登录或注册求职者账号后即可投递简历。</p>
              <Link className="button" href={`/login?next=/jobs/${job.id}`}>
                登录后投递
              </Link>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
