import React, { FC } from 'react';

import { useTranslations } from 'next-intl';

import { EuiButtonIcon } from '@elastic/eui';

import { useOrchestratorTheme } from '@/hooks';
import { WfoArrowsExpand } from '@/icons';
import { WfoTooltip } from '@/ui';

type WfoViewDetailsButtonProps = {
  onClick: () => void;
};

/**
 * @deprecated Tables now show "View details" as the first item of the row's "..." menu (`WfoMenu`).
 */
export const WfoViewDetailsButton: FC<WfoViewDetailsButtonProps> = ({ onClick }) => {
  const { theme } = useOrchestratorTheme();
  const t = useTranslations('common');

  return (
    <WfoTooltip tooltipContent={t('showAllColumnsInDetailView')}>
      <EuiButtonIcon
        iconType={() => <WfoArrowsExpand color={theme.colors.textDisabled} />}
        onClick={onClick}
        aria-label={t('showAllColumnsInDetailView')}
      />
    </WfoTooltip>
  );
};
