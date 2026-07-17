"use client";

import { startTransition, useState } from "react";
import { useRouter } from "next/navigation";

type ApplicationStatusFormProps = {
  applicationId: string;
  value: "NEW" | "REVIEWING" | "CONTACTED" | "REJECTED";
};

export function ApplicationStatusForm({ applicationId, value }: ApplicationStatusFormProps) {
  const router = useRouter();
  const [status, setStatus] = useState(value);
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleUpdate() {
    setError(null);
    setIsPending(true);

    try {
      const response = await fetch(`/api/employer/applications/${applicationId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ status }),
      });

      if (!response.ok) {
        throw new Error("状态更新失败。");
      }

      startTransition(() => {
        router.refresh();
      });
    } catch (error) {
      console.error(error);
      setError("更新失败，请重试。");
    } finally {
      setIsPending(false);
    }
  }

  return (
    <div className="inlineActions">
      <label className="srOnly" htmlFor={`status-${applicationId}`}>
        更新投递状态
      </label>
      <select
        id={`status-${applicationId}`}
        className="select"
        value={status}
        onChange={(event) =>
          setStatus(event.target.value as "NEW" | "REVIEWING" | "CONTACTED" | "REJECTED")
        }
      >
        <option value="NEW">新投递</option>
        <option value="REVIEWING">评估中</option>
        <option value="CONTACTED">已联系</option>
        <option value="REJECTED">不合适</option>
      </select>
      <button
        type="button"
        className="buttonGhost"
        onClick={handleUpdate}
        disabled={isPending || status === value}
      >
        {isPending ? "更新中..." : "更新"}
      </button>
      {error ? <p className="errorMessage">{error}</p> : null}
    </div>
  );
}
