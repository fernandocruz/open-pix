import { describe, it, expect } from "vitest";
import {
  generateCpf,
  generateCnpj,
  validateCpf,
  validateCnpj,
  formatCpf,
  formatCnpj,
} from "../../scripts/utils/cpf-cnpj-generator.js";

describe("CPF", () => {
  it("gera CPF com 11 dígitos numéricos", () => {
    const cpf = generateCpf();
    expect(cpf).toHaveLength(11);
    expect(/^\d{11}$/.test(cpf)).toBe(true);
  });

  it("CPF gerado passa na validação (20 amostras)", () => {
    for (let i = 0; i < 20; i++) {
      expect(validateCpf(generateCpf())).toBe(true);
    }
  });

  it("rejeita CPF com todos os dígitos iguais", () => {
    for (const d of ["0","1","2","3","4","5","6","7","8","9"]) {
      expect(validateCpf(d.repeat(11))).toBe(false);
    }
  });

  it("rejeita CPF com comprimento errado", () => {
    expect(validateCpf("1234567890")).toBe(false);
    expect(validateCpf("123456789012")).toBe(false);
  });

  it("rejeita CPF com dígitos verificadores errados", () => {
    expect(validateCpf("12345678900")).toBe(false);
  });

  it("formatCpf produz máscara NNN.NNN.NNN-NN", () => {
    const cpf = generateCpf();
    expect(/^\d{3}\.\d{3}\.\d{3}-\d{2}$/.test(formatCpf(cpf))).toBe(true);
  });

  it("CPF formatado ainda passa na validação", () => {
    expect(validateCpf(formatCpf(generateCpf()))).toBe(true);
  });
});

describe("CNPJ", () => {
  it("gera CNPJ com 14 dígitos numéricos", () => {
    const cnpj = generateCnpj();
    expect(cnpj).toHaveLength(14);
    expect(/^\d{14}$/.test(cnpj)).toBe(true);
  });

  it("CNPJ gerado passa na validação (20 amostras)", () => {
    for (let i = 0; i < 20; i++) {
      expect(validateCnpj(generateCnpj())).toBe(true);
    }
  });

  it("filial gerada é sempre 0001", () => {
    expect(generateCnpj().slice(8, 12)).toBe("0001");
  });

  it("rejeita CNPJ com comprimento errado", () => {
    expect(validateCnpj("1234567890123")).toBe(false);
    expect(validateCnpj("123456789012345")).toBe(false);
  });

  it("rejeita CNPJ com dígitos verificadores errados", () => {
    expect(validateCnpj("11222333000100")).toBe(false);
  });

  it("formatCnpj produz máscara NN.NNN.NNN/NNNN-NN", () => {
    const cnpj = generateCnpj();
    expect(/^\d{2}\.\d{3}\.\d{3}\/\d{4}-\d{2}$/.test(formatCnpj(cnpj))).toBe(true);
  });

  it("CNPJ formatado ainda passa na validação", () => {
    expect(validateCnpj(formatCnpj(generateCnpj()))).toBe(true);
  });
});