import React, { FC, ReactNode } from 'react';

import { WfoTooltip } from '@/ui';

interface WfoDataCellProps {
  customTooltip: ReactNode;
  children: ReactNode;
}

export const WfoDataCell: FC<WfoDataCellProps> = ({ customTooltip, children }) => {
  const tooltipContent = customTooltip || (typeof children === 'string' ? children : null);

  if (tooltipContent) {
    return <WfoTooltip tooltipContent={tooltipContent}>{children}</WfoTooltip>;
  }
  return <>{children}</>;
};
