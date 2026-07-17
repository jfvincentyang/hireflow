import { Role } from "@prisma/client";
import { notFound } from "next/navigation";
import { EmployerJobForm } from "@/components/forms/employer-job-form";
import { requireRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export default async function EditEmployerJobPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await requireRole(Role.EMPLOYER);
  const { id } = await params;
  const job = await prisma.job.findFirst({
    where: { id, companyId: user.companyId! },
  });

  if (!job) notFound();

  return (
    <div className="container stack">
      <section className="pageHeader">
        <h1 className="pageTitle">编辑职位</h1>
        <p className="sectionLead">{job.title}</p>
      </section>
      <EmployerJobForm
        job={{
          id: job.id,
          title: job.title,
          location: job.location,
          employmentType: job.employmentType,
          salaryMin: job.salaryMin,
          salaryMax: job.salaryMax,
          description: job.description,
          status: job.status,
        }}
      />
    </div>
  );
}
