"use client";

import { useDeferredValue, useState } from "react";
import Link from "next/link";
import { ApplicationStatusForm } from "@/components/forms/application-status-form";
import { StatusPill } from "@/components/status-pill";
import styles from "./application-inbox.module.css";

type ApplicationStatus = "NEW" | "REVIEWING" | "CONTACTED" | "REJECTED";

export type InboxApplication = {
  id: string;
  jobId: string;
  jobTitle: string;
  candidateName: string;
  candidateEmail: string;
  resumeText: string | null;
  resumeFilePath: string | null;
  resumeOriginalName: string | null;
  coverLetter: string | null;
  status: ApplicationStatus;
  createdAt: string;
  createdAtLabel: string;
};

type ApplicationInboxProps = {
  applications: InboxApplication[];
  showJob?: boolean;
};

const filters: Array<{ value: "ALL" | ApplicationStatus; label: string }> = [
  { value: "ALL", label: "全部" },
  { value: "NEW", label: "新投递" },
  { value: "REVIEWING", label: "评估中" },
  { value: "CONTACTED", label: "已联系" },
  { value: "REJECTED", label: "不合适" },
];

function getInitials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}

export function ApplicationInbox({ applications, showJob = false }: ApplicationInboxProps) {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<"ALL" | ApplicationStatus>("ALL");
  const [sort, setSort] = useState<"newest" | "oldest">("newest");
  const deferredQuery = useDeferredValue(query.trim().toLowerCase());

  const counts = applications.reduce(
    (result, application) => {
      result[application.status] += 1;
      return result;
    },
    { NEW: 0, REVIEWING: 0, CONTACTED: 0, REJECTED: 0 },
  );

  const visibleApplications = applications
    .filter((application) => status === "ALL" || application.status === status)
    .filter((application) => {
      if (!deferredQuery) return true;

      return [application.candidateName, application.candidateEmail, application.jobTitle]
        .join(" ")
        .toLowerCase()
        .includes(deferredQuery);
    })
    .sort((left, right) => {
      const difference = new Date(right.createdAt).getTime() - new Date(left.createdAt).getTime();
      return sort === "newest" ? difference : -difference;
    });

  return (
    <section className={styles.workspace}>
      <div className={styles.summaryBar} aria-label="投递概览">
        <div className={styles.summaryItem}>
          <span className={styles.summaryValue}>{applications.length}</span>
          <span className={styles.summaryLabel}>全部投递</span>
        </div>
        <div className={styles.summaryItem}>
          <span className={styles.summaryValue}>{counts.NEW}</span>
          <span className={styles.summaryLabel}>待处理</span>
        </div>
        <div className={styles.summaryItem}>
          <span className={styles.summaryValue}>{counts.REVIEWING}</span>
          <span className={styles.summaryLabel}>评估中</span>
        </div>
        <div className={styles.summaryItem}>
          <span className={styles.summaryValue}>{counts.CONTACTED}</span>
          <span className={styles.summaryLabel}>已联系</span>
        </div>
      </div>

      <div className={styles.toolbar}>
        <label>
          <span className="srOnly">搜索投递</span>
          <input
            className={styles.search}
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="搜索候选人、邮箱或职位"
          />
        </label>
        <label>
          <span className="srOnly">投递排序</span>
          <select className={styles.sort} value={sort} onChange={(event) => setSort(event.target.value as typeof sort)}>
            <option value="newest">最新投递优先</option>
            <option value="oldest">最早投递优先</option>
          </select>
        </label>
      </div>

      <div className={styles.filters} aria-label="按状态筛选">
        {filters.map((filter) => {
          const count = filter.value === "ALL" ? applications.length : counts[filter.value];

          return (
            <button
              key={filter.value}
              type="button"
              className={styles.filter}
              data-active={status === filter.value}
              onClick={() => setStatus(filter.value)}
            >
              {filter.label}
              <span className={styles.count}>{count}</span>
            </button>
          );
        })}
      </div>

      <p className={styles.resultLine} aria-live="polite">
        当前显示 {visibleApplications.length} 条，共 {applications.length} 条投递
      </p>

      {visibleApplications.length ? (
        <div className={styles.list}>
          {visibleApplications.map((application) => (
            <article className={styles.application} key={application.id}>
              <div className={styles.identity}>
                <div className={styles.avatar} aria-hidden="true">
                  {getInitials(application.candidateName)}
                </div>
                <div>
                  <h2 className={styles.candidateName}>{application.candidateName}</h2>
                  <p className={styles.candidateEmail}>{application.candidateEmail}</p>
                  <p className={styles.submitted}>投递于 {application.createdAtLabel}</p>
                  {showJob ? (
                    <Link className={styles.jobLink} href={`/employer/jobs/${application.jobId}/applications`}>
                      {application.jobTitle}
                    </Link>
                  ) : null}
                </div>
              </div>

              <div className={styles.content}>
                <span className={styles.contentLabel}>简历</span>
                {application.resumeText ? (
                  <p className={styles.resumeText}>{application.resumeText}</p>
                ) : (
                  <p className="muted">候选人仅上传了简历文件。</p>
                )}
                {application.resumeFilePath ? (
                  <Link className={styles.fileLink} href={`/api/resumes/${application.id}`}>
                    下载 {application.resumeOriginalName || "简历"}
                  </Link>
                ) : null}
                {application.coverLetter ? (
                  <details className={styles.coverLetter}>
                    <summary>查看求职说明</summary>
                    <p>{application.coverLetter}</p>
                  </details>
                ) : null}
              </div>

              <div className={styles.statusArea}>
                <StatusPill status={application.status} />
                <ApplicationStatusForm applicationId={application.id} value={application.status} />
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className={styles.empty}>
          <h2>没有匹配的投递</h2>
          <p className="muted">请尝试其他状态或搜索关键词。</p>
        </div>
      )}
    </section>
  );
}
