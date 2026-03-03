import { describe, it, expect } from "vitest";
import {
  generateEndToEndId,
  generateDevolutionEndToEndId,
  parseEndToEndId,
} from "../../scripts/utils/endtoendid-generator.js";

const ISPB = "12345678";
const FIXED_DATE = new Date("2024-06-15T14:35:00Z");

describe("generateEndToEndId", () => {
  it("gera ID com exatamente 32 caracteres", () => {
    expect(generateEndToEndId(ISPB)).toHaveLength(32);
  });

  it("começa com 'E'", () => {
    expect(generateEndToEndId(ISPB)[0]).toBe("E");
  });

  it("embute o ISPB nos caracteres 1-8", () => {
    expect(generateEndToEndId(ISPB).slice(1, 9)).toBe(ISPB);
  });

  it("preenche ISPB curto com zeros à esquerda", () => {
    expect(generateEndToEndId("999").slice(1, 9)).toBe("00000999");
  });

  it("embute data no formato YYYYMMDD", () => {
    expect(generateEndToEndId(ISPB, FIXED_DATE).slice(9, 17)).toBe("20240615");
  });

  it("embute hora no formato HHMM (horário local)", () => {
    const hh = String(FIXED_DATE.getHours()).padStart(2, "0");
    const mm = String(FIXED_DATE.getMinutes()).padStart(2, "0");
    expect(generateEndToEndId(ISPB, FIXED_DATE).slice(17, 21)).toBe(`${hh}${mm}`);
  });

  it("parte aleatória tem 11 caracteres", () => {
    expect(generateEndToEndId(ISPB).slice(21)).toHaveLength(11);
  });

  it("gera IDs únicos em 100 chamadas consecutivas", () => {
    const ids = new Set(Array.from({ length: 100 }, () => generateEndToEndId(ISPB)));
    expect(ids.size).toBe(100);
  });
});

describe("generateDevolutionEndToEndId", () => {
  it("começa com 'D'", () => {
    expect(generateDevolutionEndToEndId(ISPB)[0]).toBe("D");
  });

  it("tem exatamente 32 caracteres", () => {
    expect(generateDevolutionEndToEndId(ISPB)).toHaveLength(32);
  });

  it("preserva ISPB e data em relação ao ID de pagamento", () => {
    const id = generateDevolutionEndToEndId(ISPB, FIXED_DATE);
    expect(id.slice(1, 9)).toBe(ISPB);
    expect(id.slice(9, 17)).toBe("20240615");
  });
});

describe("parseEndToEndId", () => {
  it("faz parse correto de todos os campos", () => {
    const id = generateEndToEndId(ISPB, FIXED_DATE);
    const p = parseEndToEndId(id);
    expect(p.prefix).toBe("E");
    const hh = String(FIXED_DATE.getHours()).padStart(2, "0");
    const mm = String(FIXED_DATE.getMinutes()).padStart(2, "0");
    expect(p.time).toBe(`${hh}${mm}`);
    expect(p.date).toBe("20240615");
    expect(p.random).toHaveLength(11);
  });

  it("lança erro para ID menor que 32 caracteres", () => {
    expect(() => parseEndToEndId("E12345678")).toThrow();
  });

  it("lança erro para ID maior que 32 caracteres", () => {
    expect(() => parseEndToEndId("E".repeat(33))).toThrow();
  });
});