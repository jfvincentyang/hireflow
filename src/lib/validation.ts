import { Role } from "@prisma/client";
import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
});

export const candidateRegisterSchema = z.object({
  role: z.literal(Role.CANDIDATE),
  name: z.string().min(2).max(80),
  email: z.string().email(),
  password: z.string().min(8).max(100),
});

export const employerRegisterSchema = z.object({
  role: z.literal(Role.EMPLOYER),
  name: z.string().min(2).max(80),
  email: z.string().email(),
  password: z.string().min(8).max(100),
  companyName: z.string().min(2).max(120),
  companyWebsite: z.string().trim().url().optional().or(z.literal("")),
  companyDescription: z.string().trim().max(500).optional().or(z.literal("")),
});

export const jobInputSchema = z
  .object({
    title: z.string().min(2, "职位名称至少需要 2 个字符。").max(120, "职位名称不能超过 120 个字符。"),
    location: z.string().min(2, "请填写工作地点。").max(120, "工作地点不能超过 120 个字符。"),
    employmentType: z.string().min(2, "请填写职位类型。").max(40, "职位类型不能超过 40 个字符。"),
    salaryMin: z.number().int("最低薪资必须是整数。").nonnegative("最低薪资不能为负数。").nullable(),
    salaryMax: z.number().int("最高薪资必须是整数。").nonnegative("最高薪资不能为负数。").nullable(),
    description: z.string().min(30, "职位描述至少需要 30 个字符。").max(5000, "职位描述不能超过 5000 个字符。"),
    status: z.enum(["DRAFT", "PUBLISHED", "CLOSED"]),
  })
  .refine(
    (value) =>
      value.salaryMin === null ||
      value.salaryMax === null ||
      value.salaryMin <= value.salaryMax,
    {
      message: "最低薪资不能高于最高薪资。",
      path: ["salaryMin"],
    },
  );

export const applicationStatusSchema = z.object({
  status: z.enum(["NEW", "REVIEWING", "CONTACTED", "REJECTED"]),
});
