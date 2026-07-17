import { Role } from "@prisma/client";
import { EmployerJobForm } from "@/components/forms/employer-job-form";
import { requireRole } from "@/lib/auth";

export default async function NewEmployerJobPage() {
  await requireRole(Role.EMPLOYER, "/employer/jobs/new");

  return (
    <div className="container stack">
      <section className="pageHeader">
        <h1 className="pageTitle">发布新职位</h1>
        <p className="sectionLead">可以先保存为草稿，也可以立即发布。</p>
      </section>
      <EmployerJobForm />
    </div>
  );
}
