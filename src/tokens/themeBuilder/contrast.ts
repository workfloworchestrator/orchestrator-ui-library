const SRGB_CHANNEL_COUNT = 3;

// The first 3 numbers inside the brackets, or undefined when there are not 3 valid ones.
const readThreeNumbers = (brackets: string): number[] | undefined => {
  const channels = brackets
    .split(/[\s,/]+/)
    .filter(Boolean)
    .slice(0, SRGB_CHANNEL_COUNT)
    .map(Number);
  return channels.length === SRGB_CHANNEL_COUNT && channels.every(Number.isFinite) ? channels : undefined;
};

// "rgb(11, 100, 221)", "rgba(11, 100, 221, 0.5)" -> 0..255 channels; "color(srgb 0.04 0.39 0.87)" -> 0..1 channels.
const toSrgbChannels = (color: string): number[] => {
  const rgbChannels = readThreeNumbers(/^rgba?\(([^)]+)\)$/i.exec(color.trim())?.[1] ?? '');
  if (rgbChannels) return rgbChannels.map((channel) => channel / 255);
  const srgbChannels = readThreeNumbers(/^color\(srgb\s+([^)]+)\)$/i.exec(color.trim())?.[1] ?? '');
  if (srgbChannels) return srgbChannels;
  throw new Error(`Cannot read the color "${color}". Expected rgb(), rgba() or color(srgb …).`);
};

// WCAG 2.x relative luminance
const getRelativeLuminance = (color: string): number => {
  const [red, green, blue] = toSrgbChannels(color).map((channel) =>
    channel <= 0.03928 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4,
  );
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
};

/** WCAG 2.x contrast ratio, 1 to 21. Colors as a browser returns them: rgb(), rgba() or color(srgb …). */
export const getContrastRatio = (foreground: string, background: string): number => {
  const [lighterLuminance, darkerLuminance] = [getRelativeLuminance(foreground), getRelativeLuminance(background)].sort(
    (first, second) => second - first,
  );
  return (lighterLuminance + 0.05) / (darkerLuminance + 0.05);
};
