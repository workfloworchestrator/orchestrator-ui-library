import { WfoThemeModifications, wfoThemeModifications } from '../wfoThemeModifications';
import { mapThemeModificationsToTokenCssWithDefaults } from './mapThemeModificationsToTokenCss';

/**
 * Turns your EUI theme modifications into the starting CSS for your design token override file.
 * Only values that differ from the library's `wfoThemeModifications` are written.
 *
 * @deprecated Use once to start your token override file; removed after EUI is gone.
 */
export const mapThemeModificationsToTokenCss = (themeModifications: WfoThemeModifications): string =>
  mapThemeModificationsToTokenCssWithDefaults(themeModifications, wfoThemeModifications);
