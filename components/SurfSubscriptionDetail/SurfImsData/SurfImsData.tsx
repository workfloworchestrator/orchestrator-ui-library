import React, { FC, useContext, useState } from 'react';

import Link from 'next/link';

import {
    FieldValue,
    RenderableFieldValue,
    ValueOverrideFunction,
    WfoExpandableField,
    WfoJsonCodeBlock,
} from '@orchestrator-ui/orchestrator-ui-components';

import { SurfConfigContext } from '@/contexts';

import { ImsCircuitDetail } from './ImsCircuitDetail';
import { ImsInternalPortDetail } from './ImsInternalPortDetail';
import { ImsNodeDetail } from './ImsNodeDetail';
import { ImsPortDetail } from './ImsPortDetail';

export enum ImsResourceType {
    CIRCUIT = 'circuit',
    NODE = 'node',
    PORT = 'port',
    INTERNAL_PORT = 'internal_port',
}

export type ImsDataProps = {
    data: FieldValue | RenderableFieldValue;
    imsResourceType: ImsResourceType;
};

export type ImsDataWrapperProps = {
    children: (
        imsData: object | undefined,
        dataFetchTrigger: (imsId: string) => void,
    ) => React.ReactNode;
};

export enum ImsEndpointTypes {
    PORT = 'port',
    INTERNAL_PORT = 'internal_port',
    SERVICE = 'service',
    INTERNET = 'internet',
}

// Endpoints contains more data but it's left out for brevity.
export interface ImsEndpoint {
    id: string;
    type: ImsEndpointTypes;
}

// IMS data contains more but it's left out for brevity.
export interface ImsData {
    endpoints?: ImsEndpoint[];
    id: string;
}

export const SurfImsData: FC<ImsDataProps> = ({ data, imsResourceType }) => {
    const { imsBaseUrl } = useContext(SurfConfigContext);

    const [isExpanded, setIsExpanded] = useState(false);

    const handleExpand =
        (dataFetchTrigger: (imsId: string) => void) =>
        (updatedIsExpanded: boolean) => {
            setIsExpanded(updatedIsExpanded);

            if (updatedIsExpanded && data.value) {
                dataFetchTrigger(data.value.toString());
            }
        };

    if (!data.value) {
        return null;
    }

    const imsLink = `${imsBaseUrl}/form/${imsResourceType}/${data.value}`;

    const ImsDataWrapperComponent =
        getComponentForImsResourceType(imsResourceType);

    if (!ImsDataWrapperComponent) {
        return null;
    }

    return (
        <ImsDataWrapperComponent>
            {(imsData, dataFetchTrigger) => (
                <WfoExpandableField
                    isExpanded={isExpanded}
                    title={
                        <Link href={imsLink} target="_blank">
                            {data.value}
                        </Link>
                    }
                    onExpandedChange={handleExpand(dataFetchTrigger)}
                >
                    <WfoJsonCodeBlock data={imsData ?? {}} isBasicStyle />
                </WfoExpandableField>
            )}
        </ImsDataWrapperComponent>
    );
};

export const getComponentForImsResourceType = (
    imsResourceType: ImsResourceType,
) => {
    switch (imsResourceType) {
        case ImsResourceType.CIRCUIT:
            return ImsCircuitDetail;
        case ImsResourceType.NODE:
            return ImsNodeDetail;
        case ImsResourceType.PORT:
            return ImsPortDetail;
        case ImsResourceType.INTERNAL_PORT:
            return ImsInternalPortDetail;

        default:
            return null;
    }
};

export const imsRenderFunction: (
    imsResourceType: ImsResourceType,
) => ValueOverrideFunction = (imsResourceType) => {
    const ImsDataComponent = (data: FieldValue | RenderableFieldValue) => (
        <SurfImsData data={data} imsResourceType={imsResourceType} />
    );

    return ImsDataComponent;
};
