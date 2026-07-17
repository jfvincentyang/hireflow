"use client";

import { startTransition, useState } from "react";
import { useRouter } from "next/navigation";

type ApplicationFormProps = {
  jobId: string;
};

export function ApplicationForm({ jobId }: ApplicationFormProps) {
  const router = useRouter();
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  async function handleSubmit(formData: FormData) {
    setError(null);
    setSuccess(null);
    setIsPending(true);

    try {
      const response = await fetch(`/api/jobs/${jobId}/applications`, {
        method: "POST",
        body: formData,
      });

      const data = (await response.json()) as { error?: string; message?: string };
      if (!response.ok) {
        throw new Error(data.error || "投递失败，请稍后重试。");
      }

      setSuccess(data.message || "投递成功。");
      startTransition(() => {
        router.refresh();
      });
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "投递失败，请稍后重试。");
    } finally {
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
      <p className="formNote">
        请填写简历内容或上传简历文件，也可以同时提供两者。
      </p>

      <label className="label">
        简历内容或作品链接
        <textarea
          className="textarea"
          name="resumeText"
          placeholder="填写工作经历、项目经验、作品集链接或简历摘要"
        />
      </label>

      <label className="label">
        简历文件
        <input className="input" type="file" name="resumeFile" accept=".pdf,.doc,.docx,.txt" />
      </label>

      <label className="label">
        求职说明
        <textarea className="textarea" name="coverLetter" placeholder="简要说明你的优势和应聘原因" />
      </label>

      {error ? <p className="errorMessage">{error}</p> : null}
      {success ? <p className="successMessage">{success}</p> : null}

      <div className="formActions">
        <button className="button" type="submit" disabled={isPending}>
          {isPending ? "正在投递..." : "投递简历"}
        </button>
      </div>
    </form>
  );
}
