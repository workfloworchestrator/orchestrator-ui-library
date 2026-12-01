import React, { ReactNode } from 'react';

import { WfoMenu } from '@/components/WfoMenu';
import { ColumnType, WfoTableControlColumnConfig } from '@/components/WfoTable/WfoTable';

import { WfoViewDetailsMenuItem } from './WfoViewDetailsMenuItem';

type RowActionsColumnOptions<T extends object> = {
  // Adds "View details" as the first item
  onViewDetails?: (row: T) => void;
  renderRowActions?: (row: T) => ReactNode;
};

// The first column of a table: one "..." menu with every action of the row
export const getRowActionsColumn = <T extends object>({
  onViewDetails,
  renderRowActions,
}: RowActionsColumnOptions<T>): WfoTableControlColumnConfig<T> => ({
  rowActions: {
    columnType: ColumnType.CONTROL,
    width: '36px',
    renderControl: (row) => (
      <WfoMenu>
        {onViewDetails && <WfoViewDetailsMenuItem onClick={() => onViewDetails(row)} />}
        {renderRowActions?.(row)}
      </WfoMenu>
    ),
  },
});
