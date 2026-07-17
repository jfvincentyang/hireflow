"use client";

import { startTransition, useState } from "react";
import { useRouter } from "next/navigation";

export function LogoutButton() {
  const router = useRouter();
  const [isPending, setIsPending] = useState(false);

  async function handleLogout() {
    setIsPending(true);

    try {
      const response = await fetch("/api/auth/logout", {
        method: "POST",
      });

      if (!response.ok) {
        throw new Error("退出登录失败。");
      }

      startTransition(() => {
        router.push("/");
        router.refresh();
      });
    } catch (error) {
      console.error(error);
      setIsPending(false);
    }
  }

  return (
    <button type="button" className="buttonGhost" onClick={handleLogout} disabled={isPending}>
      {isPending ? "正在退出..." : "退出登录"}
    </button>
  );
}
