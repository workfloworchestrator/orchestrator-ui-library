import { isGnmiWebsocketEnabled } from '@/utils';

import { useGetSurfConfig } from './useGetSurfConfig';

export const useGnmiWebsocketEnabled = (): boolean => {
    const { gnmiWebsocketUrl } = useGetSurfConfig();

    return isGnmiWebsocketEnabled(gnmiWebsocketUrl);
};
