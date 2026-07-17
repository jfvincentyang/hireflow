import styles from "./status-pill.module.css";

type StatusPillProps = {
  status: string;
};

const tones: Record<string, string> = {
  DRAFT: "draft",
  PUBLISHED: "published",
  CLOSED: "closed",
  NEW: "new",
  REVIEWING: "reviewing",
  CONTACTED: "contacted",
  REJECTED: "rejected",
};

const labels: Record<string, string> = {
  DRAFT: "草稿",
  PUBLISHED: "招聘中",
  CLOSED: "已关闭",
  NEW: "新投递",
  REVIEWING: "评估中",
  CONTACTED: "已联系",
  REJECTED: "不合适",
};

export function StatusPill({ status }: StatusPillProps) {
  return (
    <span className={styles.pill} data-tone={tones[status] ?? "draft"}>
      {labels[status] ?? status}
    </span>
  );
}
