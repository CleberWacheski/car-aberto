import { describe, expect, it } from "vitest";
import { buildApiUrl, queryProperties, toWireNames } from "@/domain/filters";
import { parseQuestion } from "@/domain/question-parser";
import { readBaselineJson } from "../support/golden";

interface NlpCase {
  question: string;
  filters: Record<string, unknown>;
  recognized: Record<string, string>;
  url: string;
  total: number;
  sample: string[];
}

const cases = readBaselineJson<NlpCase[]>("domain/nlp.json");

describe("motor de perguntas em português", () => {
  it.each(cases.map((c) => [c.question, c] as const))(
    "“%s” vira os mesmos filtros do original",
    (question, golden) => {
      const { filters, recognized } = parseQuestion(question);
      // JSON compara também a ordem das chaves, que aparece no corpo da API.
      expect(JSON.stringify(toWireNames(filters))).toBe(JSON.stringify(golden.filters));
      expect(JSON.stringify(toWireNames(recognized))).toBe(JSON.stringify(golden.recognized));
      expect(buildApiUrl(filters)).toBe(golden.url);
      const result = queryProperties(filters);
      expect(result).toHaveLength(golden.total);
      expect(result.slice(0, 5).map((p) => p.cod_imovel)).toEqual(golden.sample);
    },
  );
});
