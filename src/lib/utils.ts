export function formatCurrency(value?: number | null) {
  if (typeof value !== "number") {
    return "薪资面议";
  }

  return new Intl.NumberFormat("zh-CN", {
    style: "currency",
    currency: "CNY",
    maximumFractionDigits: 0,
  }).format(value);
}

export function formatSalaryRange(min?: number | null, max?: number | null) {
  if (typeof min !== "number" && typeof max !== "number") {
    return "薪资面议";
  }

  if (typeof min === "number" && typeof max === "number") {
    return `${formatCurrency(min)} - ${formatCurrency(max)}`;
  }

  return typeof min === "number" ? `${formatCurrency(min)} 起` : `最高 ${formatCurrency(max)}`;
}

export function formatDate(value: Date | string) {
  const date = typeof value === "string" ? new Date(value) : value;
  return new Intl.DateTimeFormat("zh-CN", {
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(date);
}

export function slugify(input: string) {
  return input
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)+/g, "");
}

export function toIntOrNull(value: string | null | undefined) {
  if (!value) {
    return null;
  }

  const number = Number(value);
  return Number.isFinite(number) ? Math.round(number) : null;
}
