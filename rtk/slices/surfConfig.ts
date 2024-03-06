import { createSlice } from '@reduxjs/toolkit';
import type { Slice } from '@reduxjs/toolkit';

import type { SurfConfig } from '@/types';

type SurfConfigSlice = Slice<SurfConfig>;

export const getSurfConfigSlice = (config: SurfConfig): SurfConfigSlice => {
    return createSlice({
        name: 'surf',
        initialState: config,
        reducers: {},
    });
};
