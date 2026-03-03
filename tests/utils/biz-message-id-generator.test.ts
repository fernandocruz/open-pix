import { describe, it, expect } from "vitest";
import {
  generateBizMsgIdr,
  parseBizMsgIdr,
} from "../../scripts/utils/biz-message-id-generator.js";

const ISPB = "12345678";

describe("generateBizMsgIdr", () => {
  it("gera ID com exatamente 32 caracteres", () => {
    expect(generateBizMsgIdr(ISPB)).toHaveLength(32);
  });

  it("começa com 'M'", () => {
    expect(generateBizMsgIdr(ISPB)[0]).toBe("M");
  });

  it("embute o ISPB nos caracteres 1-8", () => {
    expect(generateBizMsgIdr(ISPB).slice(1, 9)).toBe(ISPB);
  });

  it("preenche ISPB curto com zeros à esquerda", () => {
    expect(generateBizMsgIdr("42").slice(1, 9)).toBe("00000042");
  });

  it("parte aleatória tem 23 caracteres", () => {
    expect(generateBizMsgIdr(ISPB).slice(9)).toHaveLength(23);
  });

  it("gera IDs únicos em 100 chamadas consecutivas", () => {
    const ids = new Set(Array.from({ length: 100 }, () => generateBizMsgIdr(ISPB)));
    expect(ids.size).toBe(100);
  });
});

describe("parseBizMsgIdr", () => {
  it("faz parse correto de todos os campos", () => {
    const id = generateBizMsgIdr(ISPB);
    const p = parseBizMsgIdr(id);
    expect(p.prefix).toBe("M");
    expect(p.ispb).toBe(ISPB);
    expect(p.random).toHaveLength(23);
  });

  it("lança erro para ID com tamanho incorreto", () => {
    expect(() => parseBizMsgIdr("M1234567")).toThrow();
    expect(() => parseBizMsgIdr("M".repeat(33))).toThrow();
  });
});