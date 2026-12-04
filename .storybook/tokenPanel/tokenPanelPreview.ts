// Runs in the story preview. Talks to the "Design tokens" panel (Storybook manager) over the channel.
import { addons } from 'storybook/preview-api';

import { normalizeSelector } from './cssSource.ts';
import {
  type CssDeclarationChange,
  type CssRuleReference,
  STYLE_PREVIEW_EVENT,
  TOKEN_PREVIEW_EVENT,
  type TokenPreviewValues,
  USED_STYLES_EVENT,
  USED_TOKENS_EVENT,
  USED_TOKENS_REQUEST_EVENT,
  type UsedCssRule,
  isEditableCssFile,
} from './tokenPanelApi.ts';

const previewedVariables = new Set<string>();

// Inline style on <html> beats every tokens.css selector, so the draft shows at once.
const showTokenPreview = (previewValues: TokenPreviewValues) => {
  const rootStyle = document.documentElement.style;
  previewedVariables.forEach((cssVariable) => rootStyle.removeProperty(cssVariable));
  previewedVariables.clear();
  Object.entries(previewValues).forEach(([cssVariable, cssValue]) => {
    rootStyle.setProperty(cssVariable, cssValue);
    previewedVariables.add(cssVariable);
  });
};

// ":hover", "::before", ":focus-visible" and so on: drop them, so a rule for a state the story is not in counts too.
const removePseudoSelectors = (selector: string) =>
  selector
    .split(',')
    .map((selectorPart) => selectorPart.replace(/::?[a-z-]+(\([^)]*\))?/gi, '').trim() || '*')
    .join(',');

const isRuleForStory = (storyRoot: Element, selector: string) => {
  try {
    const plainSelector = removePseudoSelectors(selector);
    return storyRoot.matches(plainSelector) || storyRoot.querySelector(plainSelector) !== null;
  } catch {
    return false; // A selector the browser cannot match without its pseudo part
  }
};

// Vite names a CSS module class "_<local>_<hash>_<line>". Back to ".<local>", as in the source file.
const toSourceSelector = (selectorText: string) =>
  normalizeSelector(selectorText.replace(/\._([a-zA-Z][\w-]*?)_[a-z0-9]{5}_\d+/g, '.$1'));

// Vite puts each CSS file in a <style data-vite-dev-id="/absolute/path">. Only CSS in src can be edited.
const getLibraryCssFile = (styleSheet: CSSStyleSheet) => {
  const absolutePath = (styleSheet.ownerNode as HTMLElement | null)?.dataset?.viteDevId;
  const sourceIndex = absolutePath?.lastIndexOf('/src/') ?? -1;
  const file = absolutePath && sourceIndex >= 0 ? absolutePath.slice(sourceIndex + 1) : undefined;
  return file && isEditableCssFile(file) && !file.startsWith('src/tokens/') ? file : undefined;
};

const getRuleKey = ({ file, selector, occurrence }: CssRuleReference) => `${file}|${selector}|${occurrence}`;
// The browser rules of the last scan, to show unsaved style values.
let cssRulesByKey = new Map<string, CSSStyleRule>();

/** The --wfo-* tokens and the source CSS rules that apply to an element of the story. */
const scanStory = (storyRoot: Element) => {
  const usedTokens = new Set<string>();
  const usedRules: UsedCssRule[] = [];
  const nextCssRulesByKey = new Map<string, CSSStyleRule>();
  const collectTokens = (cssText: string) => {
    for (const [, cssVariable] of cssText.matchAll(/var\((--wfo-[\w-]+)/g)) usedTokens.add(cssVariable);
  };
  const visitRules = (cssRules: CSSRuleList, file: string | undefined, occurrenceCounts: Map<string, number>) => {
    for (const cssRule of Array.from(cssRules)) {
      if (cssRule instanceof CSSStyleRule) {
        const selector = toSourceSelector(cssRule.selectorText);
        const occurrence = occurrenceCounts.get(selector) ?? 0;
        occurrenceCounts.set(selector, occurrence + 1);
        if (file) nextCssRulesByKey.set(getRuleKey({ file, selector, occurrence }), cssRule);
        if (isRuleForStory(storyRoot, cssRule.selectorText)) {
          collectTokens(cssRule.style.cssText);
          if (file) usedRules.push({ file, selector, occurrence });
        }
      }
      // @media, @layer, @supports and nested rules
      if ('cssRules' in cssRule) visitRules((cssRule as CSSGroupingRule).cssRules, file, occurrenceCounts);
    }
  };
  for (const styleSheet of Array.from(document.styleSheets)) {
    try {
      visitRules(styleSheet.cssRules, getLibraryCssFile(styleSheet), new Map());
    } catch {
      // A style sheet from another origin cannot be read. It has no --wfo-* tokens.
    }
  }
  storyRoot.querySelectorAll<HTMLElement>('[style]').forEach((element) => collectTokens(element.style.cssText));
  cssRulesByKey = nextCssRulesByKey;
  return { usedTokens: [...usedTokens], usedRules };
};

const originalStyleValues = new Map<
  string,
  { cssRule: CSSStyleRule; property: string; value: string; priority: string }
>();

// Sets the unsaved values on the browser's own CSS rules, so the story shows them at once.
const showStylePreview = (changes: CssDeclarationChange[]) => {
  originalStyleValues.forEach(({ cssRule, property, value, priority }) =>
    cssRule.style.setProperty(property, value, priority),
  );
  originalStyleValues.clear();
  changes.forEach((change) => {
    const cssRule = cssRulesByKey.get(getRuleKey(change));
    if (!cssRule) return;
    const property = change.property;
    originalStyleValues.set(`${getRuleKey(change)}|${property}`, {
      cssRule,
      property,
      value: cssRule.style.getPropertyValue(property),
      priority: cssRule.style.getPropertyPriority(property),
    });
    cssRule.style.setProperty(property, change.value);
  });
};

const sendStoryScan = () => {
  const storyRoot = document.getElementById('storybook-root');
  if (!storyRoot) return;
  const { usedTokens, usedRules } = scanStory(storyRoot);
  addons.getChannel().emit(USED_TOKENS_EVENT, usedTokens);
  addons.getChannel().emit(USED_STYLES_EVENT, usedRules);
};

export const connectTokenPanel = () => {
  const channel = addons.getChannel();
  channel.on(TOKEN_PREVIEW_EVENT, showTokenPreview);
  channel.on(STYLE_PREVIEW_EVENT, showStylePreview);
  channel.on(USED_TOKENS_REQUEST_EVENT, sendStoryScan);

  // The story can change without a new render, for example when a card opens or a CSS file is saved.
  // Send the lists again then.
  let sendTimeout: ReturnType<typeof setTimeout> | undefined;
  const observer = new MutationObserver(() => {
    clearTimeout(sendTimeout);
    sendTimeout = setTimeout(sendStoryScan, 300);
  });
  observer.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
  observer.observe(document.head, { childList: true, subtree: true, characterData: true });
};
