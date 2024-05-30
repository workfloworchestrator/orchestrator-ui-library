import React from 'react';

import { WfoTableWithFilter } from '@orchestrator-ui/orchestrator-ui-components';

export const SurfLirPrefixesList = () => {
    return (
        <WfoTableWithFilter
            data={[]}
            tableColumns={{}}
            dataSorting={{}}
            pagination={{}}
            isLoading={false}
            localStorageKey={''}
            onUpdateQueryString={() => {}}
            onUpdatePage={() => {}}
            onUpdateDataSort={() => {}}
        />
    );
};
