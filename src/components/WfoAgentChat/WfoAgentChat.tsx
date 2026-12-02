import React, { ComponentType, FC, useMemo } from 'react';

import { useTranslations } from 'next-intl';
import dynamic from 'next/dynamic';

import type { WfoChatColors, WfoChatProps } from '@orchestrator-ui/orchestrator-agent-chat';

import { useGetOrchestratorConfig, useOrchestratorTheme, useWfoSession } from '@/hooks';
import type { WfoComputedTheme } from '@/theme';

import { WfoAgentAsk, useWfoAgentPageState } from './WfoAgentPageContext';

/** A chip above the chat's input: a click sends `text` into the chat on screen. */
type WfoAgentAction = { id: string; label: string; text: string };

// TODO: drop once the dependency resolves to @orchestrator-ui/orchestrator-agent-chat 0.2.3, whose WfoChatProps
// has `ask` and `actions` (WfoChatAsk, WfoChatAction). 0.2.2 types lack them and ignores them at runtime.
type WfoChatPropsWithAsk = WfoChatProps & { ask?: WfoAgentAsk; actions?: WfoAgentAction[] };

// The popup keeps its thread in session storage and renders in a shadow root: client only.
const WfoChat = dynamic<WfoChatPropsWithAsk>(
  () =>
    import('@orchestrator-ui/orchestrator-agent-chat').then(
      (module) => module.WfoChat as ComponentType<WfoChatPropsWithAsk>,
    ),
  { ssr: false },
);

/**
 * The popup's colours from the theme, so that it wears the WFO UI's own, a deployment's overrides included.
 * The popup fills with `accent` and writes with `accentText`: EUI's `primary` and `textPrimary`.
 */
export const getWfoChatColors = (theme: WfoComputedTheme, isDarkModeActive: boolean): WfoChatColors => ({
  bg: theme.colors.backgroundBaseNeutral,
  surface: theme.colors.backgroundBaseSubdued,
  line: theme.colors.borderBasePlain,
  ink: theme.colors.textParagraph,
  muted: theme.colors.textSubdued,
  accent: theme.colors.primary,
  accentStrong: isDarkModeActive ? theme.colors.backgroundFilledPrimary : theme.colors.textPrimary,
  accentText: theme.colors.textPrimary,
  accentSoft: theme.colors.backgroundLightPrimary,
  onAccent: theme.colors.textInverse,
  mark: theme.colors.header,
  onMark: theme.colors.textGhost,
  wait: theme.colors.textWarning,
  waitSoft: theme.colors.highlight,
  danger: theme.colors.textDanger,
  dangerSoft: theme.colors.backgroundBaseDanger,
});

/**
 * The WFO agent as a chat popup in the corner of every page, for a deployment that names its agent
 * (`orchestratorAgentUrl`). The person's access token goes along, so the agent acts as them, and the theme
 * goes along, so the popup looks like the page.
 *
 * Inside a `WfoAgentPageProvider` the page the person is looking at goes along with every message (`context`, see
 * `useWfoAgentPage`), a button on the page can ask the agent about it (`ask`), and chips above the input ask about
 * the page or the open start form (`actions`). With `orchestratorAgentPageContext: false` none of these is passed.
 */
export const WfoAgentChat: FC = () => {
  const { orchestratorAgentUrl } = useGetOrchestratorConfig();
  const { session } = useWfoSession();
  const { theme, isDarkModeActive } = useOrchestratorTheme();
  const colors = useMemo(() => getWfoChatColors(theme, isDarkModeActive), [theme, isDarkModeActive]);
  const t = useTranslations('agent');
  const { isEnabled, page, context, ask } = useWfoAgentPageState();
  const hasContext = context.length > 0;
  const hasForm = hasContext && !!page?.form;

  const actions = useMemo<WfoAgentAction[] | undefined>(() => {
    if (!hasContext) return undefined;
    return [
      { id: 'askAboutPage', label: t('askAboutPageChip'), text: t('askAboutPage') },
      ...(hasForm ? [{ id: 'fillForm', label: t('fillFormChip'), text: t('fillForm') }] : []),
    ];
  }, [hasContext, hasForm, t]);

  if (!orchestratorAgentUrl) {
    return null;
  }

  return (
    <WfoChat
      agentUrl={orchestratorAgentUrl}
      token={session?.accessToken}
      theme={isDarkModeActive ? 'dark' : 'light'}
      colors={colors}
      context={isEnabled ? context : undefined}
      ask={ask}
      actions={actions}
    />
  );
};
