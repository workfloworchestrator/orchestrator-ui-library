import { ProductTag } from '@/types/types';

export type NmsProductBlockBaseData = {
    [key: string]: string | number | boolean | null;
};

export enum ProductBlockType {
    SUBSCRIPTION = 'SUBSCRIPTION',
    CUSTOMER = 'CUSTOMER',
    PRODUCT = 'PRODUCT',
    LRSS = 'LRSS',
    AGGREGATED_SERVICE_PORT = 'AGGREGATED_SERVICE_PORT',
    MSC = 'MSC',
    VC = 'VC',
    SAP = 'SAP',
    PORT = 'PORT',
    IMS = 'IMS',
    NODE = 'NODE',
}
export type SubscriptionProductBlock = {
    type: ProductBlockType.SUBSCRIPTION;
    tags: string[];
    data: NmsProductBlockBaseData;
};

export type CustomerProductBlock = {
    type: ProductBlockType.CUSTOMER;
    tags: string[];
    data: NmsProductBlockBaseData & {
        abbreviation: string;
    };
};

export type ProductProductBlock = {
    type: ProductBlockType.PRODUCT;
    tags: string[];
    data: NmsProductBlockBaseData & {
        tag: ProductTag | string;
        type: string;
    };
};

export type LrssProductBlock = {
    type: ProductBlockType.LRSS;
    tags: string[];
    data: NmsProductBlockBaseData;
};

export type AggspProductBlock = {
    type: ProductBlockType.AGGREGATED_SERVICE_PORT;
    tags: string[];
    data: NmsProductBlockBaseData & {
        title: string;
        portMode: string;
    };
};

export type MscProductBlock = {
    type: ProductBlockType.MSC;
    tags: string[];
    data: NmsProductBlockBaseData & {
        title: string;
        portMode: string;
    };
};

export type VcProductBlock = {
    type: ProductBlockType.VC;
    tags: string[];
    data: NmsProductBlockBaseData;
};

export type SapProductBlock = {
    type: ProductBlockType.SAP;
    tags: string[];
    data: NmsProductBlockBaseData & {
        portSubscriptionId: string;
        title: string;
        vlanrange: string | null;
    };
};

export type PortProductBlock = {
    type: ProductBlockType.PORT;
    tags: string[];
    data: NmsProductBlockBaseData & {
        title: string;
        portMode: string;
    };
};

export type ImsProductBlock = {
    type: ProductBlockType.IMS;
    tags: string[];
    data: NmsProductBlockBaseData & {
        id: number;
        connectorType: string;
        ifaceType: string;
        fiberType: string;
        lineName: string;
        patchposition: string;
        port: string;
        status: string;
    };
};

export type NodeProductBlock = {
    type: ProductBlockType.NODE;
    tags: string[];
    data: NmsProductBlockBaseData & {
        id: number;
        name: string;
    };
};

export type UnknownProductBlock = {
    type: string;
    tags: string[];
    data: NmsProductBlockBaseData;
};

export type NmsProductBlock =
    | SubscriptionProductBlock
    | CustomerProductBlock
    | ProductProductBlock
    | LrssProductBlock
    | AggspProductBlock
    | MscProductBlock
    | VcProductBlock
    | SapProductBlock
    | PortProductBlock
    | ImsProductBlock
    | NodeProductBlock
    | UnknownProductBlock;
