import React, { useState } from 'react';
import type { ReactNode } from 'react';
import { Provider } from 'react-redux';

import { getSurfStore } from '@/rtk/store';
import type { SurfConfig } from '@/types';

export type SurfStoreProviderProps = {
    initialSurfConfig: SurfConfig;
    children: ReactNode;
};

export const SurfStoreProvider = ({
    initialSurfConfig,
    children,
}: SurfStoreProviderProps) => {
    const store = getSurfStore(initialSurfConfig);
    const [surfStore] = useState(store);

    return <Provider store={surfStore}>{children}</Provider>;
};
