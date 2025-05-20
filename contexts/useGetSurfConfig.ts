import { useContext } from 'react';

import { SurfConfigContext } from '@/contexts';

export const useGetSurfConfig = () => {
    const surfConfig = useContext(SurfConfigContext);

    return {
        ...surfConfig,
    };
};
