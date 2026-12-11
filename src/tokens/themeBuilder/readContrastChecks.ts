import { getContrastRatio } from './contrast';

export type ContrastCheck = { modeLabel: string; pairLabel: string; ratio: number };

const COLOR_MODES = [
  { modeLabel: 'Light', attributeValue: 'light' },
  { modeLabel: 'Dark', attributeValue: 'dark' },
] as const;

const CONTRAST_PAIRS = [
  {
    pairLabel: 'button text on primary',
    foreground: '--wfo-color-action-primary-text',
    background: '--wfo-color-action-primary-background',
  },
  {
    pairLabel: 'primary on page background',
    foreground: '--wfo-color-action-primary-background',
    background: '--wfo-color-background-default',
  },
] as const;

const COLOR_MODE_ATTRIBUTE = 'data-wfo-color-mode';

/**
 * The contrast of the 2 pairs the base primary color touches, in light and in dark mode.
 * The browser computes the colors (including `color-mix()`), so no formula is copied into JavaScript.
 * It switches the mode on <html>, reads, and switches back in one synchronous call, so nothing paints in between.
 */
export const readContrastChecks = (): ContrastCheck[] => {
  const rootElement = document.documentElement;
  const previousColorMode = rootElement.getAttribute(COLOR_MODE_ATTRIBUTE);
  const probeElement = document.createElement('span');
  probeElement.hidden = true;
  document.body.appendChild(probeElement);
  const readComputedColor = (cssVariable: string) => {
    probeElement.style.color = `var(${cssVariable})`;
    return getComputedStyle(probeElement).color;
  };

  try {
    return COLOR_MODES.flatMap(({ modeLabel, attributeValue }) => {
      rootElement.setAttribute(COLOR_MODE_ATTRIBUTE, attributeValue);
      return CONTRAST_PAIRS.map(({ pairLabel, foreground, background }) => ({
        modeLabel,
        pairLabel,
        ratio: getContrastRatio(readComputedColor(foreground), readComputedColor(background)),
      }));
    });
  } finally {
    if (previousColorMode === null) rootElement.removeAttribute(COLOR_MODE_ATTRIBUTE);
    else rootElement.setAttribute(COLOR_MODE_ATTRIBUTE, previousColorMode);
    probeElement.remove();
  }
};
