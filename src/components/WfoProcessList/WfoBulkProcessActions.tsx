import React from 'react';

import { WfoBulkProcessActionButton } from './WfoBulkProcessActionButton';
import { WfoBulkProcessNoteButton } from './WfoBulkProcessNoteButton';
import type { WfoBulkProcessAction } from './useBulkProcessAction';
import type { ProcessListRow } from './utils';

export type { WfoBulkProcessAction } from './useBulkProcessAction';

export type WfoBulkProcessActionsProps = {
  actions: WfoBulkProcessAction[];
  translationNamespace: string;
  selectedProcesses: ProcessListRow[];
  onActionDone: () => void;
};

export const WfoBulkProcessActions = ({
  actions,
  translationNamespace,
  selectedProcesses,
  onActionDone,
}: WfoBulkProcessActionsProps) => (
  <>
    {actions.map((action) =>
      action === 'note' ?
        <WfoBulkProcessNoteButton
          key={action}
          translationNamespace={translationNamespace}
          selectedProcesses={selectedProcesses}
          onActionDone={onActionDone}
        />
      : <WfoBulkProcessActionButton
          key={action}
          action={action}
          translationNamespace={translationNamespace}
          selectedProcesses={selectedProcesses}
          onActionDone={onActionDone}
        />,
    )}
  </>
);
