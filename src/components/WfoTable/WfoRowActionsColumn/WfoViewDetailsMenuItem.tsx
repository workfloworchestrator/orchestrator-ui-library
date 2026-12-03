import React, { FC } from 'react';

import { useTranslations } from 'next-intl';

import { WfoMenuItem } from '@/components/WfoMenu';
import { WfoArrowsExpand } from '@/icons';

type WfoViewDetailsMenuItemProps = {
  onClick: () => void;
};

export const WfoViewDetailsMenuItem: FC<WfoViewDetailsMenuItemProps> = ({ onClick }) => {
  const t = useTranslations('common');

  return (
    <WfoMenuItem icon={WfoArrowsExpand} onClick={onClick}>
      {t('viewDetails')}
    </WfoMenuItem>
  );
};
