"use client";

import { startTransition, useState } from "react";
import { useRouter } from "next/navigation";
import { Role } from "@prisma/client";

type AuthMode = "login" | "candidate-register" | "employer-register";

type AuthFormProps = {
  mode: AuthMode;
  nextPath?: string;
};

export function AuthForm({ mode, nextPath }: AuthFormProps) {
  const router = useRouter();
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(formData: FormData) {
    setError(null);
    setIsPending(true);

    try {
      const body =
        mode === "login"
          ? {
              email: String(formData.get("email") || ""),
              password: String(formData.get("password") || ""),
              nextPath,
            }
          : {
              role: mode === "candidate-register" ? Role.CANDIDATE : Role.EMPLOYER,
              name: String(formData.get("name") || ""),
              email: String(formData.get("email") || ""),
              password: String(formData.get("password") || ""),
              companyName: String(formData.get("companyName") || ""),
              companyWebsite: String(formData.get("companyWebsite") || ""),
              companyDescription: String(formData.get("companyDescription") || ""),
            };

      const response = await fetch(mode === "login" ? "/api/auth/login" : "/api/auth/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(body),
      });

      const data = (await response.json()) as { error?: string; redirectTo?: string };

      if (!response.ok) {
        throw new Error(data.error || "提交失败，请稍后重试。");
      }

      startTransition(() => {
        router.push(data.redirectTo || "/");
        router.refresh();
      });
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "表单提交失败。");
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
      {mode !== "login" ? (
        <label className="label">
          姓名
          <input className="input" name="name" placeholder="请输入姓名" required />
        </label>
      ) : null}

      <label className="label">
        邮箱
        <input className="input" type="email" name="email" placeholder="name@example.com" required />
      </label>

      <label className="label">
        密码
        <input className="input" type="password" name="password" placeholder="至少 8 位字符" required />
      </label>

      {mode === "employer-register" ? (
        <>
          <label className="label">
            公司名称
            <input className="input" name="companyName" placeholder="请输入公司名称" required />
          </label>
          <label className="label">
            公司官网
            <input className="input" name="companyWebsite" placeholder="https://example.com" />
          </label>
          <label className="label">
            公司简介
            <textarea
              className="textarea"
              name="companyDescription"
              placeholder="介绍公司业务、团队和招聘方向"
            />
          </label>
        </>
      ) : null}

      {error ? <p className="errorMessage">{error}</p> : null}

      <div className="formActions">
        <button className="button" type="submit" disabled={isPending}>
          {isPending
            ? "正在提交..."
            : mode === "login"
              ? "登录"
              : mode === "candidate-register"
                ? "注册求职者账号"
                : "注册企业账号"}
        </button>
      </div>
    </form>
  );
}
