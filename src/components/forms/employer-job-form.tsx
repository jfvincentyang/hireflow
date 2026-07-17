"use client";

import { startTransition, useState } from "react";
import { useRouter } from "next/navigation";

type EmployerJobFormProps = {
  job?: {
    id: string;
    title: string;
    location: string;
    employmentType: string;
    salaryMin: number | null;
    salaryMax: number | null;
    description: string;
    status: "DRAFT" | "PUBLISHED" | "CLOSED";
  };
};

export function EmployerJobForm({ job }: EmployerJobFormProps) {
  const router = useRouter();
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const isEditing = Boolean(job);

  async function handleSubmit(formData: FormData) {
    setError(null);
    setIsPending(true);

    const payload = {
      title: String(formData.get("title") || ""),
      location: String(formData.get("location") || ""),
      employmentType: String(formData.get("employmentType") || ""),
      salaryMin: String(formData.get("salaryMin") || ""),
      salaryMax: String(formData.get("salaryMax") || ""),
      description: String(formData.get("description") || ""),
      status: String(formData.get("status") || "DRAFT"),
    };

    try {
      const response = await fetch(isEditing ? `/api/employer/jobs/${job?.id}` : "/api/employer/jobs", {
        method: isEditing ? "PATCH" : "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const data = (await response.json()) as { error?: string };
      if (!response.ok) {
        throw new Error(data.error || "职位保存失败。");
      }

      startTransition(() => {
        router.push("/employer/jobs");
        router.refresh();
      });
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "职位保存失败。");
      setIsPending(false);
    }
  }

  return (
    <form
      className="panel formGrid"
      action={(formData) => {
        void handleSubmit(formData);
      }}
    >
      <div className="grid gridTwo">
        <label className="label">
          职位名称
          <input className="input" name="title" defaultValue={job?.title} required />
        </label>
        <label className="label">
          工作地点
          <input className="input" name="location" defaultValue={job?.location} required />
        </label>
      </div>

      <div className="grid gridTwo">
        <label className="label">
          职位类型
          <input className="input" name="employmentType" defaultValue={job?.employmentType} required />
        </label>
        <label className="label">
          发布状态
          <select className="select" name="status" defaultValue={job?.status ?? "DRAFT"}>
            <option value="DRAFT">草稿</option>
            <option value="PUBLISHED">招聘中</option>
            <option value="CLOSED">已关闭</option>
          </select>
        </label>
      </div>

      <div className="grid gridTwo">
        <label className="label">
          最低月薪（元）
          <input className="input" type="number" min="0" name="salaryMin" defaultValue={job?.salaryMin ?? ""} />
        </label>
        <label className="label">
          最高月薪（元）
          <input className="input" type="number" min="0" name="salaryMax" defaultValue={job?.salaryMax ?? ""} />
        </label>
      </div>

      <label className="label">
        职位描述
        <textarea className="textarea" name="description" defaultValue={job?.description} required />
      </label>

      {error ? <p className="errorMessage">{error}</p> : null}

      <div className="formActions">
        <button className="button" type="submit" disabled={isPending}>
          {isPending ? "正在保存..." : isEditing ? "保存修改" : "创建职位"}
        </button>
      </div>
    </form>
  );
}
