import { Prisma } from '@prisma/client';

/**
 * Safely converts a Prisma JsonValue (stored as a JSON array in SQLite) to string[].
 */
export function toStringArray(value: Prisma.JsonValue | null | undefined): string[] {
  if (!Array.isArray(value)) {
    return [];
  }
  return value.filter((item): item is string => typeof item === 'string');
}
