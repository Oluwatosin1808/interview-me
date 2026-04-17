export const salaryRanges: Record<string, { min: number; max: number }> = {
  "data-scientist": { min: 6_000_000, max: 12_000_000 },
  "frontend-developer": { min: 4_000_000, max: 9_000_000 },
  "product-manager": { min: 5_000_000, max: 10_000_000 },
  "product-designer": { min: 3_000_000, max: 8_000_000 },
  "data-analyst": { min: 3_000_000, max: 7_000_000 },
  "social-media-manager": { min: 2_000_000, max: 5_000_000 },
  "graphic-designer": { min: 2_000_000, max: 4_000_000 }
};

export function generateRandomSalary(role: string): number {
  const range = salaryRanges[role];
  if (!range) return 0;
  return Math.floor(Math.random() * (range.max - range.min + 1)) + range.min;
}

export function formatSalary(salary: number): string {
  return `₦${(salary / 1_000_000).toFixed(1)}M`;
}
