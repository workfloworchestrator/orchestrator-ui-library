import {
    ProductLifecycleStatus,
    SubscriptionStatus,
} from '@orchestrator-ui/orchestrator-ui-components';

import { NmsPortDetailType } from '@/types';

import type {
    SurfNmsPortDetailContainerProps,
    SurfNmsPortDetailPortCardProps,
} from './SurfNmsPortDetailComponents/';

export enum NmsProductBlockType {
    AGGREGATED_SERVICE_PORT = 'AGGREGATED_SERVICE_PORT',
    CUSTOMER = 'CUSTOMER',
    ESI = 'ESI',
    IMS = 'IMS',
    IPAM = 'IPAM',
    IP_PREFIX = 'IP_PREFIX',
    IRB = 'IRB',
    LRSS = 'LRSS',
    MSC = 'MSC',
    NODE = 'NODE',
    PORT = 'PORT',
    PRODUCT = 'PRODUCT',
    SAP = 'SAP',
    SAPSS = 'SAPSS',
    SUBSCRIPTION = 'SUBSCRIPTION',
    UNKNOWN = 'UNKNOWN',
    VC = 'VC',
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

type IpamProductBlockInstanceValues = {
    type: NmsProductBlockType.IPAM;
    ipamId: string;
    parent: number;
    parentLabel: string;
    prefix: string;
    state: number;
    stateLabel: string;
    version: number;
    vrf: number;
    vrfLabel: string;
};

type IpPrefixProductBlockInstanceValues = {
    type: NmsProductBlockType.IP_PREFIX;
    name: string;
    subscriptionInstanceId: string;
    ownerSubscriptionId: string;
    label: string;
    customerAggregate: boolean;
    toInternet: boolean;
    planned: boolean;
    ipamPrefixId: number;
    parentPrefix: string;
    extraInformation: string;
    writeToRipeDb: boolean;
    ddosAutoMitigation: boolean;
    title: string;
    prefix: string;
    state: number;
    stateLabel: string;
    version: number;
    vrf: number;
    vrfLabel: string;
};

type SapssProductBlockInstanceValues = {
    type: NmsProductBlockType.SAPSS;
    name: string;
    subscriptionInstanceId: string;
    ownerSubscriptionId: string;
    label: string;
    customerIpv4Mtu: number;
    customerIpv6Mtu: number;
    bfd: boolean;
    bfdMinimumInterval: string | null;
    bfdMultiplier: string | null;
    bgpSessionPriority: string;
    bgpHashAlgorithm: string;
    bgpExportPolicy: string;
    bgpPassword: string;
    ptpIpv4IpamId: number;
    ptpIpv6IpamId: number;
    enableRouting: boolean;
    gracefulRestart: boolean;
    title: string;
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
    | IpamProductBlockInstanceValues
    | IpPrefixProductBlockInstanceValues
    | SapssProductBlockInstanceValues
    | UnknownProductBlockInstanceValues;

/*
 * Port detail entries shown as tabs on a port card. SERVICE_PORT and IRB_PORT
 * describe physical ports and can occur multiple times per card. IP_CONFIG and
 * IP_PREFIXES are derived from the SAPSS block above the port and occur at
 * most once per card.
 */
export type NmsServicePortDetail = {
    type: NmsPortDetailType.SERVICE_PORT;
    id: number;
    node: string;
    physicalPort: string;
    portSubscriptionId: string;
    interface?: string;
    connector?: string;
    fiberType?: string;
    patch?: string;
};

export type NmsIrbPortDetail = {
    type: NmsPortDetailType.IRB_PORT;
    id: number;
    node: string;
    physicalPort: string;
    portSubscriptionId: string;
};

export type NmsPhysicalPortDetail = NmsServicePortDetail | NmsIrbPortDetail;
export type NmsPhysicalPortDetailType = NmsPhysicalPortDetail['type'];

export type NmsPtpSubnetDetail = {
    ipamId: string;
    prefix: string;
    vrfLabel: string;
    stateLabel: string;
};

export type NmsIpConfigDetail = {
    type: NmsPortDetailType.IP_CONFIG;
    bfd: boolean;
    bfdMinimumInterval: string | null;
    bfdMultiplier: string | null;
    bgpExportPolicy: string;
    bgpHashAlgorithm: string;
    bgpSessionPriority: string;
    customerIpv4Mtu: number;
    customerIpv6Mtu: number;
    enableRouting: boolean;
    gracefulRestart: boolean;
    ptpIpv4Subnet?: NmsPtpSubnetDetail;
    ptpIpv6Subnet?: NmsPtpSubnetDetail;
};

export type NmsIpPrefixDetail = {
    prefix: string;
    title: string;
    subscriptionId: string;
    stateLabel: string;
    vrfLabel: string;
    customerAggregate: boolean;
    toInternet: boolean;
    ddosAutoMitigation: boolean;
};

export type NmsIpPrefixesDetail = {
    type: NmsPortDetailType.IP_PREFIXES;
    prefixes: NmsIpPrefixDetail[];
};

export type NmsPortDetail =
    | NmsServicePortDetail
    | NmsIrbPortDetail
    | NmsIpConfigDetail
    | NmsIpPrefixesDetail;

export const isPhysicalPortDetail = (
    portDetail: NmsPortDetail,
): portDetail is NmsPhysicalPortDetail =>
    portDetail.type === NmsPortDetailType.SERVICE_PORT ||
    portDetail.type === NmsPortDetailType.IRB_PORT;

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
