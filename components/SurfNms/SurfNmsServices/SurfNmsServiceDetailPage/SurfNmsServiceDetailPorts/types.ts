import {
    ProductLifecycleStatus,
    SubscriptionStatus,
} from '@orchestrator-ui/orchestrator-ui-components';

import type {
    SurfNmsPortDetailContainerProps,
    SurfNmsPortDetailPortCardProps,
} from './SurfNmsPortDetailComponents/';

export enum NmsProductBlockType {
    SUBSCRIPTION = 'SUBSCRIPTION',
    CUSTOMER = 'CUSTOMER',
    ESI = 'ESI',
    PRODUCT = 'PRODUCT',
    LRSS = 'LRSS',
    AGGREGATED_SERVICE_PORT = 'AGGREGATED_SERVICE_PORT',
    MSC = 'MSC',
    VC = 'VC',
    SAP = 'SAP',
    PORT = 'PORT',
    IMS = 'IMS',
    NODE = 'NODE',
    UNKNOWN = 'UNKNOWN',
    IRB = 'IRB',
}

export type NmsNestedProductBlock = {
    id: string;
    parent: string | null;
    tags: string[];
    type: NmsProductBlockType;
    productBlockInstanceValues: NmsProductBlockInstanceValues;
    productBlocks: NmsNestedProductBlock[];
};

type SubscriptionProductBlockInstanceValues = {
    type: NmsProductBlockType.SUBSCRIPTION;
    subscriptionId: string;
    customerId: string;
    description: string;
    status: SubscriptionStatus;
};

type CustomerProductBlockInstanceValues = {
    type: NmsProductBlockType.CUSTOMER;
    uuid: string;
    abbreviation: string;
    name: string;
};

type ProductProductBlockInstanceValues = {
    type: NmsProductBlockType.PRODUCT;
    id: string;
    description: string;
    name: string;
    status: ProductLifecycleStatus;
    tag: string;
};

type LrssProductBlockInstanceValues = {
    type: NmsProductBlockType.LRSS;
    [key: string]: string | number | boolean | null;
};

type AggspProductBlockInstanceValues = {
    type: NmsProductBlockType.AGGREGATED_SERVICE_PORT;
    portMode: string;
    subscriptionInstanceId: string;
    title: string;
};

type MscProductBlockInstanceValues = {
    type: NmsProductBlockType.MSC;
    portMode: string;
    portSubscriptionId: string;
    serviceTag: string;
    subscriptionInstanceId: string;
    title: string;
};

type VcProductBlockInstanceValues = {
    type: NmsProductBlockType.VC;
    subscriptionInstanceId: string;
    title: string;
};

type EsiProductBlockInstanceValues = {
    type: NmsProductBlockType.ESI;
    subscriptionInstanceId: string;
    title: string;
    name: string;
};

type SapProductBlockInstanceValues = {
    type: NmsProductBlockType.SAP;
    subscriptionInstanceId: string;
    title: string;
    portSubscriptionId: string;
    vlanrange: string;
};

type PortProductBlockInstanceValues = {
    type: NmsProductBlockType.PORT;
    subscriptionInstanceId: string;
    title: string;
    portMode: string;
    imsCircuitId: string;
};

type IrbPortBlockInstanceValues = {
    type: NmsProductBlockType.IRB;
    imsCircuitId: number;
    label: string;
    name: string;
    nsoServiceId: string;
    ownerSubscriptionId: string;
    subscriptionInstanceId: string;
    title: string;
};

type ImsProductBlockInstanceValues = {
    type: NmsProductBlockType.IMS;
    id: string;
    connectorType: string;
    ifaceType: string;
    fiberType: string;
    lineName: string;
    patchposition: string;
    port: string;
    status: string;
};

type NodeProductBlockInstanceValues = {
    type: NmsProductBlockType.NODE;
    id: string;
    name: string;
};

type UnknownProductBlockInstanceValues = {
    type: NmsProductBlockType.UNKNOWN;
    [key: string]: string | number | boolean | null;
};

export type NmsProductBlockInstanceValues =
    | SubscriptionProductBlockInstanceValues
    | CustomerProductBlockInstanceValues
    | ProductProductBlockInstanceValues
    | LrssProductBlockInstanceValues
    | AggspProductBlockInstanceValues
    | MscProductBlockInstanceValues
    | VcProductBlockInstanceValues
    | SapProductBlockInstanceValues
    | PortProductBlockInstanceValues
    | ImsProductBlockInstanceValues
    | NodeProductBlockInstanceValues
    | EsiProductBlockInstanceValues
    | IrbPortBlockInstanceValues
    | UnknownProductBlockInstanceValues;

export enum NmsNestedPortComponentType {
    CONTAINER = 'CONTAINER',
    PORT_CARD = 'PORT_CARD',
    PORT_DETAIL = 'PORT_DETAIL',
    SKIP = 'SKIP',
}

type NmsNestedPortComponentProps =
    | SurfNmsPortDetailContainerProps
    | SurfNmsPortDetailPortCardProps
    | { type: NmsNestedPortComponentType.SKIP };

export type NmsNestedPortComponent = {
    type: NmsNestedPortComponentType;
    componentProps: NmsNestedPortComponentProps;
    nestedComponents: NmsNestedPortComponent[];
};
