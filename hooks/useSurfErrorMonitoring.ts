import { useContext } from 'react';

import { SurfErrorMonitoringContext } from '@/contexts/SurfErrorMonitoringProvider';

export const useSurfErrorMonitoring = () =>
    useContext(SurfErrorMonitoringContext);
