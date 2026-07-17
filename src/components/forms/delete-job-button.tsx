"use client";

import { startTransition, useState } from "react";
import { useRouter } from "next/navigation";

type DeleteJobButtonProps = {
  jobId: string;
};

export function DeleteJobButton({ jobId }: DeleteJobButtonProps) {
  const router = useRouter();
  const [isPending, setIsPending] = useState(false);

  async function handleDelete() {
    const confirmed = window.confirm("确认删除该职位及其全部投递记录吗？");
    if (!confirmed) return;

    setIsPending(true);

    try {
      const response = await fetch(`/api/employer/jobs/${jobId}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        throw new Error("职位删除失败。");
      }

      startTransition(() => {
        router.refresh();
      });
    } catch (error) {
      console.error(error);
      setIsPending(false);
    }
  }

  return (
    <button className="buttonGhost" type="button" onClick={handleDelete} disabled={isPending}>
      {isPending ? "删除中..." : "删除"}
    </button>
  );
}
