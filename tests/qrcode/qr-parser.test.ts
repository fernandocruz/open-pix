import { describe, it, expect } from "vitest";
import { parseQrPayload } from "../../scripts/qrcode/qr-parser.js";

// Payload estático mínimo e bem formado (CRC calculado corretamente)
// Estrutura: tag 00 + tag 26 (GUI + chave) + tag 52 + tag 53 + tag 58 + tag 59 + tag 60 + tag 63
const STATIC_QR =
  "00020126330014br.gov.bcb.pix011198765432109520400005303986" +
  "5802BR5909NOME LOJA6009SAO PAULO6304";

function appendCrc(payload: string): string {
  // CRC-16/CCITT-FALSE
  const data = payload + "6304";
  let crc = 0xffff;
  for (let i = 0; i < data.length; i++) {
    crc = ((crc << 8) & 0xffff) ^ CRC_TABLE[((crc >> 8) ^ data.charCodeAt(i)) & 0xff];
  }
  return payload + "6304" + crc.toString(16).toUpperCase().padStart(4, "0");
}

// Tabela CRC inline para que o teste seja autossuficiente
const CRC_TABLE = new Uint16Array(256);
for (let i = 0; i < 256; i++) {
  let crc = i << 8;
  for (let j = 0; j < 8; j++) crc = (crc << 1) ^ (crc & 0x8000 ? 0x1021 : 0);
  CRC_TABLE[i] = crc & 0xffff;
}

const VALID_QR = appendCrc(
  "00020126330014br.gov.bcb.pix0111987654321095204000053039865802BR5909NOME LOJA6009SAO PAULO"
);

describe("parseQrPayload — payload válido", () => {
  it("CRC é válido", () => {
    expect(parseQrPayload(VALID_QR).crcValid).toBe(true);
  });

  it("extrai chave Pix", () => {
    expect(parseQrPayload(VALID_QR).pixKey).toBe("98765432109");
  });

  it("extrai nome do comerciante", () => {
    expect(parseQrPayload(VALID_QR).merchantName).toBe("NOME LOJA");
  });

  it("extrai cidade do comerciante", () => {
    expect(parseQrPayload(VALID_QR).merchantCity).toBe("SAO PAULO");
  });

  it("não reporta issues em payload bem formado", () => {
    expect(parseQrPayload(VALID_QR).issues).toHaveLength(0);
  });
});

describe("parseQrPayload — detecção de erros", () => {
  it("detecta CRC inválido", () => {
    const bad = VALID_QR.slice(0, -4) + "FFFF";
    const result = parseQrPayload(bad);
    expect(result.crcValid).toBe(false);
    expect(result.issues.some((i) => i.includes("CRC"))).toBe(true);
  });

  it("detecta GUI inválido no MAI", () => {
    const bad = VALID_QR.replace("br.gov.bcb.pix", "br.com.invalido.xxx");
    const result = parseQrPayload(bad);
    expect(result.issues.some((i) => i.includes("GUI"))).toBe(true);
  });

  it("detecta moeda diferente de 986 (BRL)", () => {
    // Substitui 986 (BRL) por 840 (USD)
    const bad = VALID_QR.replace("5303986", "5303840");
    const result = parseQrPayload(bad);
    expect(result.issues.some((i) => i.includes("currency") || i.includes("986"))).toBe(true);
  });

  it("detecta país diferente de BR", () => {
    const bad = VALID_QR.replace("5802BR", "5802US");
    const result = parseQrPayload(bad);
    expect(result.issues.some((i) => i.includes("country") || i.includes("BR"))).toBe(true);
  });
});