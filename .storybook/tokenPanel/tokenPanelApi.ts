// Shared by the token panel (Storybook manager), the story preview and the dev server middleware (Node).
export const TOKEN_PANEL_ADDON_ID = 'wfo/design-tokens';
export const TOKEN_PANEL_API = '/__wfo-tokens';
/** Channel event: manager -> preview. Payload: CSS variable name -> draft value. */
export const TOKEN_PREVIEW_EVENT = 'wfo/design-tokens/preview';
export const TOKEN_FILES = ['base.json', 'color.light.json', 'color.dark.json'] as const;
export type TokenFile = (typeof TOKEN_FILES)[number];
export type TokenChange = { file: TokenFile; path: string[]; value: string };
export type TokenPreviewValues = Record<string, string>;
/** Channel event: manager -> preview. Asks for the tokens the current story uses. */
export const USED_TOKENS_REQUEST_EVENT = 'wfo/design-tokens/request-used';
/** Channel event: preview -> manager. Payload: the CSS variable names the current story uses. */
export const USED_TOKENS_EVENT = 'wfo/design-tokens/used';

// "Component styles" panel
export const STYLES_PANEL_ADDON_ID = 'wfo/component-styles';
export const STYLES_PANEL_API = '/__wfo-styles';
/** Channel event: preview -> manager. Payload: UsedCssRule[], the source CSS rules that apply to the story. */
export const USED_STYLES_EVENT = 'wfo/component-styles/used';
/** Channel event: manager -> preview. Payload: CssDeclarationChange[], the unsaved values. */
export const STYLE_PREVIEW_EVENT = 'wfo/component-styles/preview';
/** A CSS rule, found by its file (from the library root), normalized selector and how many same selectors come before it. */
export type CssRuleReference = { file: string; selector: string; occurrence: number };
export type UsedCssRule = CssRuleReference;
export type CssDeclaration = { property: string; value: string };
export type CssSourceRule = { selector: string; occurrence: number; atRule?: string; declarations: CssDeclaration[] };
export type CssDeclarationChange = CssRuleReference & CssDeclaration;
/** Only CSS in src can be read or saved. */
export const isEditableCssFile = (file: string) => /^src\/[\w./-]+\.css$/.test(file) && !file.includes('..');
