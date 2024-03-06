import { configureStore } from '@reduxjs/toolkit';
import type { EnhancedStore } from '@reduxjs/toolkit';
import type { Dispatch, UnknownAction } from '@reduxjs/toolkit';

import { surfApi } from '@/rtk/api';
import { getSurfConfigSlice } from '@/rtk/slices/surfConfig';
import type { SurfConfig } from '@/types';

// import {CombinedState} from "@reduxjs/toolkit/query";

export type RootState = {
    surfApi: any;
    surfConfig: SurfConfig;
};

export const getSurfStore = (
    surfConfig: SurfConfig,
): EnhancedStore<RootState> => {
    const configSlice = getSurfConfigSlice(surfConfig);

    const surfStore = configureStore({
        reducer: {
            [surfApi.reducerPath]: surfApi.reducer,
            surfConfig: configSlice.reducer,
        },
        middleware: (getDefaultMiddleware) =>
            getDefaultMiddleware().concat(surfApi.middleware),
    });

    return surfStore;
};

export type AppDispatch = Dispatch<UnknownAction>;
