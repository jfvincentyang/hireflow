import { ApplicationStatus, JobStatus, PrismaClient, Role } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const demoPassword = process.env.HIREFLOW_DEMO_PASSWORD?.trim();
  if (!demoPassword || demoPassword.length < 8) {
    throw new Error("Set HIREFLOW_DEMO_PASSWORD to at least 8 characters before seeding demo accounts.");
  }

  await prisma.session.deleteMany();
  await prisma.application.deleteMany();
  await prisma.job.deleteMany();
  await prisma.user.deleteMany();
  await prisma.company.deleteMany();

  const passwordHash = await bcrypt.hash(demoPassword, 10);

  const [acme, northstar] = await Promise.all([
    prisma.company.create({
      data: {
        name: "星云科技",
        slug: "acme-hiring",
        description: "专注企业效率产品的技术团队，长期招聘研发与产品人才。",
        website: "https://acme.example.com",
      },
    }),
    prisma.company.create({
      data: {
        name: "北辰数字工作室",
        slug: "northstar-studio",
        description: "以设计驱动的软件工作室，为成长型团队打造数字化产品。",
        website: "https://northstar.example.com",
      },
    }),
  ]);

  const [acmeEmployer, northstarEmployer, candidate] = await Promise.all([
    prisma.user.create({
      data: {
        email: "employer@acme.test",
        passwordHash,
        role: Role.EMPLOYER,
        name: "李敏",
        companyId: acme.id,
      },
    }),
    prisma.user.create({
      data: {
        email: "employer@northstar.test",
        passwordHash,
        role: Role.EMPLOYER,
        name: "王晨",
        companyId: northstar.id,
      },
    }),
    prisma.user.create({
      data: {
        email: "candidate@test.com",
        passwordHash,
        role: Role.CANDIDATE,
        name: "陈嘉",
      },
    }),
  ]);

  const [frontendJob, backendJob, opsJob] = await Promise.all([
    prisma.job.create({
      data: {
        companyId: acme.id,
        title: "前端开发工程师",
        location: "上海 · 混合办公",
        employmentType: "全职",
        salaryMin: 25000,
        salaryMax: 38000,
        description:
          "使用 React 和 TypeScript 构建高质量的企业产品，与产品和设计团队紧密合作，持续优化用户体验与前端工程质量。",
        status: JobStatus.PUBLISHED,
        publishedAt: new Date(),
      },
    }),
    prisma.job.create({
      data: {
        companyId: acme.id,
        title: "后端开发工程师",
        location: "远程办公",
        employmentType: "全职",
        salaryMin: 28000,
        salaryMax: 42000,
        description:
          "负责核心 API、数据模型与平台稳定性建设，参与招聘产品的架构设计和持续迭代。",
        status: JobStatus.DRAFT,
      },
    }),
    prisma.job.create({
      data: {
        companyId: northstar.id,
        title: "招聘运营专员",
        location: "北京 · 现场办公",
        employmentType: "全职",
        salaryMin: 18000,
        salaryMax: 24000,
        description:
          "负责跨团队招聘协作、面试安排、候选人沟通及招聘数据维护。",
        status: JobStatus.PUBLISHED,
        publishedAt: new Date(),
      },
    }),
  ]);

  await prisma.application.create({
    data: {
      jobId: frontendJob.id,
      candidateId: candidate.id,
      resumeText:
        "5 年前端开发经验，熟悉 TypeScript、性能优化和设计系统。作品集：https://portfolio.example.com",
      coverLetter:
        "我重视产品体验和工程质量，希望能参与贵公司的产品建设并持续创造用户价值。",
      status: ApplicationStatus.REVIEWING,
    },
  });

  console.log("Seed complete");
  console.log({
    demoAccounts: {
      employer: {
        email: acmeEmployer.email,
      },
      employer2: {
        email: northstarEmployer.email,
      },
      candidate: {
        email: candidate.email,
      },
    },
    publishedJobs: [frontendJob.title, opsJob.title],
    draftJobs: [backendJob.title],
  });
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
