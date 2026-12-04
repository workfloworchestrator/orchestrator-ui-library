import type { EuiThemeComputed, EuiThemeModifications } from '@elastic/eui';

import { wfoColorValues } from '../tokens/generated/tokens';

type WfoThemeExtraColors = {
  colors: {
    LIGHT: {
      header: string;
    };
    DARK: {
      header: string;
    };
  };
};

export type WfoComputedModifications = {
  colors: {
    header: string;
  };
};

type WfoThemeModifications = EuiThemeModifications<WfoThemeExtraColors>;

export type WfoComputedTheme = EuiThemeComputed<WfoComputedModifications>;

type WfoColorValues = (typeof wfoColorValues)[keyof typeof wfoColorValues];

/** The EUI colors of one color mode, from the design tokens. */
const toEuiColors = (colors: WfoColorValues) => ({
  accent: colors.brandAccent,
  backgroundBaseAccent: colors.backgroundAccent,
  backgroundBaseDisabled: colors.backgroundDisabled,
  backgroundBaseInteractiveHover: colors.backgroundHover,
  backgroundBaseNeutral: colors.backgroundNeutral,
  backgroundBasePlain: colors.backgroundDefault,
  backgroundBaseSubdued: colors.backgroundSubdued,
  backgroundFilledDanger: colors.actionDangerBackground,
  backgroundFilledPrimary: colors.actionPrimaryBackground,
  backgroundLightPrimary: colors.backgroundHighlight,
  borderBasePlain: colors.borderField,
  borderBaseSubdued: colors.borderDefault,
  danger: colors.statusDangerIcon,
  header: colors.backgroundHeader,
  highlight: colors.backgroundAttention,
  link: colors.textLink,
  primary: colors.brandPrimary,
  shadow: colors.shadow,
  success: colors.statusSuccessIcon,
  textAccent: colors.textAccent,
  textDanger: colors.textDanger,
  textDisabled: colors.textDisabled,
  textHeading: colors.textHeading,
  textInverse: colors.textInverse,
  textParagraph: colors.textDefault,
  textPrimary: colors.textLink,
  textSubdued: colors.textSubdued,
  textSuccess: colors.textSuccess,
  textWarning: colors.textWarning,
  warning: colors.statusWarningBase,
});

/*
 * Eui's default theme is Borealis. This is applied automatically. These are the modifications passed into modify
 * property when calling EuiProvider
 */
export const wfoThemeModifications: WfoThemeModifications = {
  base: 16,
  /*
   * EUI 122 (eui-theme-borealis 8) introduced semantic corner radius tokens and repointed its
   * components at them: `control` (8px) for buttons/inputs/tabs, `panel` (12px) for panels, cards
   * and popovers and `frame` (16px) for modals. Up to EUI 113 all of these resolved to 4px.
   * These overrides keep the existing Workflow Orchestrator look; remove them to adopt the
   * Borealis defaults, which also means revisiting the components that still hardcode
   * the deprecated `border.radius.small`/`border.radius.medium` tokens.
   */
  border: {
    radius: {
      inline: '4px',
      control: '4px',
      panel: '4px',
      frame: '4px',
    },
  },
  /*
   * eui-theme-borealis 8 added `font.title.letterSpacing: -0.2px`, which EuiTitle (and so page
   * headers) now applies. Up to EUI 113 titles had normal letter spacing; keep that.
   */
  font: {
    title: {
      letterSpacing: 'normal',
    },
  },
  breakpoint: {
    xs: 0,
    s: 575,
    m: 768,
    l: 992,
    xl: 1200,
    xxl: 1600,
  },
  size: {
    base: '16px',
    xxs: '2px',
    xs: '4px',
    s: '8px',
    m: '12px',
    l: '24px',
    xl: '32px',
    xxl: '40px',
    xxxl: '48px',
    xxxxl: '64px',
  },
  /*
   * All colors come from the design tokens in src/tokens/source/color.*.json, so the design system parts (CSS
   * variables --wfo-*) and the EUI components use the same values. Change a color there and run pnpm build:tokens.
   */
  colors: {
    DARK: toEuiColors(wfoColorValues.dark),
    LIGHT: toEuiColors(wfoColorValues.light),
  },
};
