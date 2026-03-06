/**
 * XML Sanitization Utilities.
 *
 * Prevents XML injection by escaping the five predefined XML entities
 * and enforces the character set allowed by the Catálogo de Serviços
 * do SFN (Volume VI, seção "Codificação das Mensagens").
 *
 * Allowed Unicode code points (Catálogo v5.11, p.6):
 *   Caractere ::= #x0009 | #x000A | #x000D | [#x0020-#x007E]
 *               | #x0085 | [#x00A0-#x00FF]
 *
 * This covers Basic Latin (ASCII printable) and Latin-1 Supplement,
 * excluding C0/C1 control characters not accepted by XML 1.0.
 *
 * The five characters that are special in XML:
 *   &  → &amp;
 *   <  → &lt;
 *   >  → &gt;
 *   "  → &quot;
 *   '  → &apos;
 */

/**
 * Regex that matches a single character OUTSIDE the Bacen-allowed set.
 *
 * Allowed:
 *   U+0009 (tab), U+000A (line feed), U+000D (carriage return),
 *   U+0020–U+007E (printable ASCII),
 *   U+0085 (NEL),
 *   U+00A0–U+00FF (Latin-1 Supplement, non-control)
 *
 * Everything else is invalid and will be stripped.
 */
const INVALID_CHAR_RE =
  /[^\u0009\u000A\u000D\u0020-\u007E\u0085\u00A0-\u00FF]/g;

/** Non-global version for use with .test() — avoids lastIndex state issues. */
const INVALID_CHAR_RE_TEST =
  /[^\u0009\u000A\u000D\u0020-\u007E\u0085\u00A0-\u00FF]/;

/**
 * Strips characters that fall outside the Bacen SPI allowed character set.
 *
 * The Catálogo de Serviços (Volume VI, v5.11) restricts XML text content
 * to Basic Latin + Latin-1 Supplement ranges, excluding C0/C1 control
 * characters not accepted by XML 1.0. Any character outside this range
 * (e.g. emojis, CJK, Cyrillic, characters above U+00FF) is removed.
 *
 * @example
 *   sanitizeLatin1("João 😀 da Silva")
 *   // → "João  da Silva"
 *
 *   sanitizeLatin1("Ação válida — ok")
 *   // → "Ação válida  ok"  (em dash U+2014 is stripped)
 */
export function sanitizeLatin1(input: string): string {
  return input.replace(INVALID_CHAR_RE, "");
}

/**
 * Validates whether every character in the string belongs to the Bacen
 * allowed character set. Returns true if the string is fully compliant.
 *
 * @example
 *   isValidLatin1("João da Silva")  // → true
 *   isValidLatin1("Ação 😀")        // → false (emoji U+1F600)
 */
export function isValidLatin1(input: string): boolean {
  return !INVALID_CHAR_RE_TEST.test(input);
}

/**
 * Returns an array of objects describing each invalid character found,
 * including its position, the character itself, and its Unicode code point.
 * Returns an empty array if the string is fully valid.
 *
 * Useful for generating descriptive error messages during input validation.
 *
 * @example
 *   findInvalidChars("Olá 🎉 mundo™")
 *   // → [
 *   //     { index: 4, char: "🎉", codePoint: "U+1F389" },
 *   //     { index: 11, char: "™", codePoint: "U+2122" }
 *   //   ]
 */
export function findInvalidChars(
  input: string,
): Array<{ index: number; char: string; codePoint: string }> {
  const results: Array<{ index: number; char: string; codePoint: string }> = [];

  for (let i = 0; i < input.length; i++) {
    const code = input.codePointAt(i)!;

    const isAllowed =
      code === 0x0009 ||
      code === 0x000a ||
      code === 0x000d ||
      (code >= 0x0020 && code <= 0x007e) ||
      code === 0x0085 ||
      (code >= 0x00a0 && code <= 0x00ff);

    if (!isAllowed) {
      results.push({
        index: i,
        char: String.fromCodePoint(code),
        codePoint: `U+${code.toString(16).toUpperCase().padStart(4, "0")}`,
      });

      // Skip the low surrogate of a surrogate pair (astral characters)
      if (code > 0xffff) {
        i++;
      }
    }
  }

  return results;
}

/**
 * Validates a set of named fields and throws a descriptive error if any field
 * contains characters outside the Bacen-allowed Latin-1 set.
 *
 * Use this at the entry point of public functions (generators, API handlers)
 * to reject bad input early with a clear message, rather than silently
 * stripping characters deep inside escapeXml().
 *
 * @param fields - Record mapping field names to their string values.
 *                 Undefined/null values are silently skipped.
 *
 * @throws Error with a message listing every invalid character per field,
 *         including the field name, the character, and its Unicode code point.
 *
 * @example
 *   assertLatin1Fields({
 *     name: "João da Silva",      // OK — Latin-1
 *     description: "Café ☕ test", // FAIL — ☕ is U+2615
 *   });
 *   // throws: Invalid characters in XML field "description": '☕' (U+2615) at position 5
 */
export function assertLatin1Fields(
  fields: Record<string, string | undefined>,
): void {
  const violations: string[] = [];

  for (const [fieldName, value] of Object.entries(fields)) {
    if (value == null) continue;
    if (isValidLatin1(value)) continue;

    const invalid = findInvalidChars(value);
    const details = invalid
      .map((c) => `'${c.char}' (${c.codePoint}) at position ${c.index}`)
      .join(", ");

    violations.push(`"${fieldName}": ${details}`);
  }

  if (violations.length > 0) {
    throw new Error(
      `Invalid characters in XML field${violations.length > 1 ? "s" : ""} ${violations.join("; ")}. ` +
      `Only Basic Latin and Latin-1 Supplement characters are allowed ` +
      `(Catálogo de Serviços do SFN, Volume VI, v5.11).`,
    );
  }
}

/**
 * Escapes a string for safe inclusion in XML text content or attribute values.
 *
 * This function performs two operations in sequence:
 * 1. Strips any character outside the Bacen Latin-1 allowed set
 * 2. Escapes the five predefined XML entities
 *
 * @example
 *   escapeXml('John & Jane <"test">')
 *   // → 'John &amp; Jane &lt;&quot;test&quot;&gt;'
 *
 *   escapeXml('Café ☕ Ltda')
 *   // → 'Café  Ltda'  (coffee emoji stripped, é preserved)
 */
export function escapeXml(unsafe: string): string {
  return sanitizeLatin1(unsafe)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}
