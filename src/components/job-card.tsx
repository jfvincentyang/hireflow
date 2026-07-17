import Link from "next/link";
import { JobStatus, type Company, type Job } from "@prisma/client";
import { formatDate, formatSalaryRange } from "@/lib/utils";
import { StatusPill } from "@/components/status-pill";
import styles from "./job-card.module.css";

type JobCardProps = {
  job: Job & {
    company: Company;
    _count?: {
      applications: number;
    };
  };
  showStatus?: boolean;
};

export function JobCard({ job, showStatus = false }: JobCardProps) {
  return (
    <article className={styles.card}>
      <div className={styles.top}>
        <div>
          <p className={styles.company}>{job.company.name}</p>
          <h3 className={styles.title}>
            <Link href={`/jobs/${job.id}`}>{job.title}</Link>
          </h3>
        </div>
        {showStatus ? <StatusPill status={job.status} /> : null}
      </div>

      <p className={styles.summary}>{job.description}</p>

      <div className={styles.metaGrid}>
        <div className={styles.metaItem}>
          <span className={styles.metaLabel}>工作地点</span>
          <span className={styles.metaValue}>{job.location}</span>
        </div>
        <div className={styles.metaItem}>
          <span className={styles.metaLabel}>职位类型</span>
          <span className={styles.metaValue}>{job.employmentType}</span>
        </div>
        <div className={styles.metaItem}>
          <span className={styles.metaLabel}>薪资</span>
          <span className={styles.metaValue}>{formatSalaryRange(job.salaryMin, job.salaryMax)}</span>
        </div>
        <div className={styles.metaItem}>
          <span className={styles.metaLabel}>
            {job.status === JobStatus.PUBLISHED ? "发布时间" : "更新时间"}
          </span>
          <span className={styles.metaValue}>{formatDate(job.publishedAt ?? job.updatedAt)}</span>
        </div>
      </div>

      <div className="inlineActions">
        <Link className="button" href={`/jobs/${job.id}`}>
          查看详情
        </Link>
        {typeof job._count?.applications === "number" ? (
          <p className="helperText">{job._count.applications} 份投递</p>
        ) : null}
      </div>
    </article>
  );
}
