import Link from "next/link";
import { AuthForm } from "@/components/forms/auth-form";

export default function CandidateRegisterPage() {
  return (
    <div className="container stack">
      <section className="pageHeader">
        <h1 className="pageTitle">求职者注册</h1>
        <p className="sectionLead">注册后即可投递职位并跟踪招聘进度。</p>
      </section>
      <div className="grid gridTwo">
        <AuthForm mode="candidate-register" />
        <section className="panel stack">
          <h2 className="sectionTitle">已经有账号？</h2>
          <Link className="buttonSecondary" href="/login">
            前往登录
          </Link>
        </section>
      </div>
    </div>
  );
}
