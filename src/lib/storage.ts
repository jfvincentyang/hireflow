import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";

const storageRoot = path.join(process.cwd(), "storage");
const resumeRoot = path.join(storageRoot, "resumes");

async function ensureResumeRoot() {
  await mkdir(resumeRoot, { recursive: true });
}

export async function saveResumeFile(file: File) {
  await ensureResumeRoot();

  const extension = path.extname(file.name) || ".bin";
  const fileName = `${crypto.randomUUID()}${extension}`;
  const filePath = path.join(resumeRoot, fileName);
  const buffer = Buffer.from(await file.arrayBuffer());

  await writeFile(filePath, buffer);

  return {
    absolutePath: filePath,
    relativePath: path.relative(storageRoot, filePath).replaceAll("\\", "/"),
    originalName: file.name,
    mimeType: file.type || "application/octet-stream",
  };
}

export function resolveStoredFile(relativePath: string) {
  return path.join(storageRoot, relativePath);
}

export async function readStoredFile(relativePath: string) {
  const absolutePath = resolveStoredFile(relativePath);
  return readFile(absolutePath);
}
