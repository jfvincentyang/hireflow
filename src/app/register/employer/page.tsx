import Link from "next/link";
import { AuthForm } from "@/components/forms/auth-form";

export default function EmployerRegisterPage() {
  return (
    <div className="container stack">
      <section className="pageHeader">
        <h1 className="pageTitle">企业注册</h1>
        <p className="sectionLead">创建公司工作台，开始发布和管理招聘职位。</p>
      </section>
      <div className="grid gridTwo">
        <AuthForm mode="employer-register" />
        <section className="panel stack">
          <h2 className="sectionTitle">已经有企业账号？</h2>
          <Link className="buttonSecondary" href="/login">
            前往登录
          </Link>
        </section>
      </div>
    </div>
  );
}
