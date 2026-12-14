export interface PageQuery {
  limit?: number;
  offset?: number;
}

export function parsePagination(query: PageQuery): { limit: number; offset: number } {
  const rawLimit = Number(query.limit);
  const rawOffset = Number(query.offset);
  const limit = Number.isFinite(rawLimit) && rawLimit > 0 ? Math.min(Math.floor(rawLimit), 100) : 20;
  const offset = Number.isFinite(rawOffset) && rawOffset > 0 ? Math.floor(rawOffset) : 0;
  return { limit, offset };
}

export function paged<T>(data: T[], total: number, limit: number, offset: number) {
  return { data, total, count: data.length, offset, limit };
}
