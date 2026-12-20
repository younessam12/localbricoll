export function getPageCount(totalItems: number, pageSize: number): number {
  if (!Number.isFinite(totalItems) || !Number.isFinite(pageSize) || pageSize <= 0) return 0;
  return Math.ceil(Math.max(0, totalItems) / pageSize);
}