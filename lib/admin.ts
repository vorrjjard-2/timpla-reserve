import { auth } from "@/auth";

/** Guard for admin server actions — middleware protects pages, this protects mutations. */
export async function requireAdmin() {
  const session = await auth();
  if (!session?.user) {
    throw new Error("Unauthorized");
  }
  return session.user;
}

/**
 * Parse a seat spec like "A1-A10" or "A1, A2, B5-B8" into an ordered list of
 * labels. Ranges need a shared alphabetic prefix and numeric suffixes.
 */
export function parseSeatSpec(spec: string): string[] {
  const labels: string[] = [];
  for (const part of spec.split(",").map((p) => p.trim()).filter(Boolean)) {
    const range = part.match(/^([A-Za-z]+)(\d+)\s*-\s*([A-Za-z]+)?(\d+)$/);
    if (range) {
      const [, prefix, startStr, endPrefix, endStr] = range;
      if (endPrefix && endPrefix.toUpperCase() !== prefix.toUpperCase()) {
        throw new Error(`Range "${part}" mixes prefixes.`);
      }
      const start = parseInt(startStr, 10);
      const end = parseInt(endStr, 10);
      if (end < start || end - start > 99) {
        throw new Error(`Range "${part}" is invalid.`);
      }
      for (let i = start; i <= end; i++) labels.push(`${prefix.toUpperCase()}${i}`);
    } else if (/^[A-Za-z0-9-]{1,10}$/.test(part)) {
      labels.push(part.toUpperCase());
    } else {
      throw new Error(`"${part}" is not a valid seat label.`);
    }
  }
  const unique = [...new Set(labels)];
  if (unique.length !== labels.length) {
    throw new Error("Seat labels must be unique.");
  }
  return unique;
}
