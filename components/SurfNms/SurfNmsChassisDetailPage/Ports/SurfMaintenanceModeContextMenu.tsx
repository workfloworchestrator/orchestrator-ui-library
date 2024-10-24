import React from 'react';

import type { EuiContextMenuPanelDescriptor } from '@elastic/eui';
import { WfoRowContextMenu } from '@orchestrator-ui/orchestrator-ui-components';

// Todo: how to determine current state of maintenance
// - subscription detail page has a "maintenance" field
// - http://localhost:3001/nms/services/04a32860-e869-4b52-bbba-8555e56cae90 --> seems more information is
//   needed to determine to offer maintenance mode. In this case the the subscription is out of sync --> same predicate as subscription detail
export const SurfMaintenanceModeContextMenu = () => {
    const panels: EuiContextMenuPanelDescriptor[] = [
        {
            id: 0,
            items: [
                {
                    name: 'Enable Maintenance Mode',
                    disabled: false,
                    onClick: () => console.log('Enable Maintenance Mode'),
                },
                {
                    name: 'Disable Maintenance Mode',
                    disabled: true,
                    onClick: () => console.log('Disable Maintenance Mode'),
                },
            ],
        },
    ];

    return <WfoRowContextMenu items={panels} />;
};
