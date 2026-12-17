import { describe, expect, it } from "vitest";

describe("ambiente de testes", () => {
  it("roda no Node 24", () => {
    expect(process.versions.node.split(".")[0]).toBe("24");
  });
});
