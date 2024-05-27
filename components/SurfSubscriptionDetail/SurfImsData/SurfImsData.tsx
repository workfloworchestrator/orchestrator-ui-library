import React, { FC, useContext, useState } from 'react';

import Link from 'next/link';

import {
    FieldValue,
    ValueOverrideFunction,
    WfoExpandableField,
    WfoJsonCodeBlock,
} from '@orchestrator-ui/orchestrator-ui-components';

import {
    WfoImsCircuitDetail,
    WfoImsNodeDetail,
    WfoImsPortDetail,
} from '@/components/SurfSubscriptionDetail/SurfImsData/SurfImsDataWrappers';
import { SurfConfigContext } from '@/contexts';

export enum ImsResourceType {
    CIRCUIT = 'circuit',
    NODE = 'node',
    PORT = 'port',
}

export type WfoImsDataProps = {
    data: FieldValue;
    imsResourceType: ImsResourceType;
};

export const SurfImsData: FC<WfoImsDataProps> = ({ data, imsResourceType }) => {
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
            return WfoImsCircuitDetail;
        case ImsResourceType.NODE:
            return WfoImsNodeDetail;
        case ImsResourceType.PORT:
            return WfoImsPortDetail;
        default:
            return null;
    }
};

export const imsRenderFunction: (
    imsResourceType: ImsResourceType,
) => ValueOverrideFunction = (imsResourceType) => {
    const ImsDataComponent = (data: FieldValue) => (
        <SurfImsData data={data} imsResourceType={imsResourceType} />
    );

    return ImsDataComponent;
};
