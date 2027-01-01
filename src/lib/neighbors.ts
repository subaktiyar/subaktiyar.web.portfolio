/** Satu sebelum dan satu sesudah. Di ujung daftar, diambil dua dari sisi yang ada. */
export function neighbors<T extends { slug: string }>(list: T[], slug: string): T[] {
  const at = list.findIndex((x) => x.slug === slug);
  const start = Math.min(Math.max(at - 1, 0), Math.max(list.length - 3, 0));
  return list.slice(start, start + 3).filter((x) => x.slug !== slug);
}
