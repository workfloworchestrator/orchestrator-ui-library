// Reads and edits the rules of a plain CSS file (our CSS modules: no nesting).
// Used by the dev server for the "Component styles" panel.
import type { CssSourceRule } from './tokenPanelApi.ts';

/** The same selector text in the source and in the browser (CSSOM uses double quotes and its own spaces). */
export const normalizeSelector = (selector: string) =>
  selector
    .replace(/'/g, '"')
    .replace(/\s+/g, ' ')
    .replace(/\s*([,>+~])\s*/g, '$1')
    .trim();

type ParsedRule = CssSourceRule & {
  declarationRanges: { property: string; valueStart: number; valueEnd: number }[];
};

// Comments become spaces, so every index still points to the same place in the source.
const maskComments = (cssText: string) =>
  cssText.replace(/\/\*[\s\S]*?\*\//g, (comment) => comment.replace(/[^\n]/g, ' '));

const findClosingBrace = (maskedText: string, openBraceIndex: number) => {
  let depth = 0;
  for (let charIndex = openBraceIndex; charIndex < maskedText.length; charIndex++) {
    if (maskedText[charIndex] === '{') depth++;
    if (maskedText[charIndex] === '}' && --depth === 0) return charIndex;
  }
  return maskedText.length;
};

const parseDeclarations = (maskedText: string, bodyStart: number, bodyEnd: number) => {
  const declarationRanges: ParsedRule['declarationRanges'] = [];
  let segmentStart = bodyStart;
  let parenthesesDepth = 0;
  for (let charIndex = bodyStart; charIndex <= bodyEnd; charIndex++) {
    const char = maskedText[charIndex];
    if (char === '(') parenthesesDepth++;
    if (char === ')') parenthesesDepth--;
    if ((char === ';' && parenthesesDepth === 0) || charIndex === bodyEnd) {
      const segment = maskedText.slice(segmentStart, charIndex);
      const colonIndex = segment.indexOf(':');
      if (colonIndex > 0) {
        const rawValue = segment.slice(colonIndex + 1);
        const valueStart = segmentStart + colonIndex + 1 + (rawValue.length - rawValue.trimStart().length);
        const valueEnd = segmentStart + colonIndex + 1 + rawValue.trimEnd().length;
        if (valueEnd > valueStart) {
          declarationRanges.push({ property: segment.slice(0, colonIndex).trim(), valueStart, valueEnd });
        }
      }
      segmentStart = charIndex + 1;
    }
  }
  return declarationRanges;
};

/** Every style rule in source order, also inside @media. @keyframes and @font-face are skipped. */
export const parseCssRules = (cssText: string): ParsedRule[] => {
  const maskedText = maskComments(cssText);
  const rules: ParsedRule[] = [];
  const occurrenceCounts = new Map<string, number>();
  const atRuleStack: string[] = [];
  let preludeStart = 0;

  for (let charIndex = 0; charIndex < maskedText.length; charIndex++) {
    const char = maskedText[charIndex];
    if (char === ';') preludeStart = charIndex + 1;
    if (char === '}') {
      atRuleStack.pop();
      preludeStart = charIndex + 1;
    }
    if (char !== '{') continue;

    const prelude = maskedText.slice(preludeStart, charIndex).trim();
    if (/^@(media|supports|layer|container)\b/.test(prelude)) {
      atRuleStack.push(prelude.replace(/\s+/g, ' '));
      preludeStart = charIndex + 1;
      continue;
    }
    const closingBraceIndex = findClosingBrace(maskedText, charIndex);
    if (!prelude.startsWith('@')) {
      const selector = normalizeSelector(prelude);
      const occurrence = occurrenceCounts.get(selector) ?? 0;
      occurrenceCounts.set(selector, occurrence + 1);
      const declarationRanges = parseDeclarations(maskedText, charIndex + 1, closingBraceIndex);
      rules.push({
        selector,
        occurrence,
        atRule: atRuleStack.length ? atRuleStack.join(' ') : undefined,
        declarations: declarationRanges.map(({ property, valueStart, valueEnd }) => ({
          property,
          value: cssText.slice(valueStart, valueEnd),
        })),
        declarationRanges,
      });
    }
    charIndex = closingBraceIndex;
    preludeStart = closingBraceIndex + 1;
  }
  return rules;
};

/** Returns the CSS text with one declaration value replaced. The rest of the text stays as it is. */
export const setCssDeclaration = (
  cssText: string,
  { selector, occurrence, property, value }: { selector: string; occurrence: number; property: string; value: string },
) => {
  const rule = parseCssRules(cssText).find(
    (parsedRule) => parsedRule.selector === selector && parsedRule.occurrence === occurrence,
  );
  if (!rule) throw new Error(`No rule "${selector}" in the source`);
  const declarationRange = rule.declarationRanges.findLast((range) => range.property === property);
  if (!declarationRange) throw new Error(`No "${property}" in rule "${selector}"`);
  return cssText.slice(0, declarationRange.valueStart) + value + cssText.slice(declarationRange.valueEnd);
};
