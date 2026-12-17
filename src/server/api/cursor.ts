// Cursor de paginação: base64 de {"offset": N}. Opaco para o cliente, que só
// repassa o next_cursor recebido na página anterior.
import { z } from "zod";

const cursorSchema = z.object({
  offset: z.number().refine((offset) => Number.isInteger(offset) && offset >= 0),
});

/** Posição inicial indicada pelo cursor; 0 sem cursor; null se o cursor for inválido. */
export function decodeCursor(cursor: string | null): number | null {
  if (!cursor) return 0;
  try {
    const decoded: unknown = JSON.parse(Buffer.from(cursor, "base64").toString("utf8"));
    const result = cursorSchema.safeParse(decoded);
    return result.success ? result.data.offset : null;
  } catch {
    return null;
  }
}

export function encodeCursor(offset: number): string {
  return Buffer.from(JSON.stringify({ offset })).toString("base64");
}
