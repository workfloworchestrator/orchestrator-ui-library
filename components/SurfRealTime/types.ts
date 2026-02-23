import { NmsServiceStatus } from '@/types';

export type ImsEndpoint = {
    id: number | string;
    type?: string;
    speed?: string;
    iface_type?: string;
    port?: string;
    endpoints?: ImsEndpoint[]; // nested
};

export type PortResult = {
    id: number | string;
    port: string;
    iface_type: string;
};

export type ImsServiceData = {
    endpoints?: ImsEndpoint[];
};

export type GnmiTrafficMessage = {
    datetime: string;
    timestamp: number;
    interface: string;
    type: string;
    value: NmsServiceStatus;
    rate: string;
};

export interface UseSurfRealTimePortsProps {
    endpoints?: ImsEndpoint[];
}
