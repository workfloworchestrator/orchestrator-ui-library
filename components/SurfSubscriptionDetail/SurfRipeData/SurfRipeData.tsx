import React, { FC, ReactNode } from 'react';

import { EuiBadge } from '@elastic/eui';

export type SurfRipeDataProps = {
    dummy: ReactNode;
    range: string;
};

export const SurfRipeData: FC<SurfRipeDataProps> = ({ dummy }) => {
    if (typeof dummy !== 'boolean') {
        return <>{dummy}</>;
    }

    // Todo: service call here

    return <EuiBadge>{dummy.toString() + ' (overridden render)'}</EuiBadge>;
};
