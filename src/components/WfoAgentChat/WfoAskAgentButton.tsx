import React, { FC } from 'react';

import { useTranslations } from 'next-intl';

import { EuiButton, EuiButtonEmpty, EuiFlexItem } from '@elastic/eui';

import { useGetOrchestratorConfig } from '@/hooks';

import { WfoAgentAskKey, useWfoAgentPageState } from './WfoAgentPageContext';

export type WfoAskAgentButtonProps = {
  /** The question asked: "help me with this page", or "help me fill in this form" (shown only with a form open). */
  textKey?: WfoAgentAskKey;
  size?: 's' | 'm';
  /** An empty button, for a row of quiet secondary buttons. */
  isQuiet?: boolean;
  /** Wraps the button in an `EuiFlexItem` that does not grow, for a place in an `EuiFlexGroup`. */
  isFlexItem?: boolean;
};

const buttonLabelKeys: Record<WfoAgentAskKey, string> = {
  askAboutPage: 'askAboutPageButton',
  fillForm: 'fillFormButton',
};

/**
 * Opens the agent's chat on a new chat and asks it about the page on screen. Shown only when the deployment has an
 * agent (`orchestratorAgentUrl`) and the page has published its context; its text is a fixed translation.
 */
export const WfoAskAgentButton: FC<WfoAskAgentButtonProps> = ({
  textKey = 'askAboutPage',
  size = 'm',
  isQuiet = false,
  isFlexItem = false,
}) => {
  const t = useTranslations('agent');
  const { orchestratorAgentUrl } = useGetOrchestratorConfig();
  const { page, context, askAgent } = useWfoAgentPageState();

  const isShown = !!orchestratorAgentUrl && context.length > 0 && (textKey !== 'fillForm' || !!page?.form);
  if (!isShown) return null;

  const Button = isQuiet ? EuiButtonEmpty : EuiButton;
  const button = (
    <Button size={size} iconType="sparkles" iconSide="left" onClick={() => askAgent(textKey)}>
      {t(buttonLabelKeys[textKey])}
    </Button>
  );

  return isFlexItem ? <EuiFlexItem grow={false}>{button}</EuiFlexItem> : button;
};
