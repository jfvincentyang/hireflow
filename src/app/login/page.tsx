import Link from "next/link";
import { AuthForm } from "@/components/forms/auth-form";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const { next } = await searchParams;

  return (
    <div className="container stack">
      <section className="pageHeader">
        <h1 className="pageTitle">登录</h1>
        <p className="sectionLead">使用求职者或企业账号登录。</p>
      </section>
      <div className="grid gridTwo">
        <AuthForm mode="login" nextPath={next} />
        <section className="panel stack">
          <h2 className="sectionTitle">还没有账号？</h2>
          <Link className="button" href="/register/candidate">
            注册求职者账号
          </Link>
          <Link className="buttonSecondary" href="/register/employer">
            注册企业账号
          </Link>
        </section>
      </div>
    </div>
  );
}
