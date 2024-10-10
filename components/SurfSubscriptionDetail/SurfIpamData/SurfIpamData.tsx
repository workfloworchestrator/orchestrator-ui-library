import React, { FC, useState } from 'react';

import {
    FieldValue,
    ValueOverrideFunction,
    WfoExpandableField,
    WfoJsonCodeBlock,
} from '@orchestrator-ui/orchestrator-ui-components';

import {
    WfoIpamAddress,
    WfoIpamDataWrapperProps,
    WfoIpamPrefix,
} from '@/components/SurfSubscriptionDetail/SurfIpamData/SurfIpamDataWrappers';

export enum IpamResourceType {
    ADDRESS = 'address',
    PREFIX = 'prefix',
}

export type WfoIpamDataProps = {
    data: FieldValue;
    ipamResourceType: IpamResourceType;
};

export const SurfIpamData: FC<WfoIpamDataProps> = ({
    data,
    ipamResourceType,
}) => {
    const [isExpanded, setIsExpanded] = useState(false);

    const handleExpand =
        (dataFetchTrigger: (ipamId: string) => void) =>
        (updatedIsExpanded: boolean) => {
            setIsExpanded(updatedIsExpanded);

            if (updatedIsExpanded && data.value) {
                dataFetchTrigger(data.value.toString());
            }
        };

    if (!data.value) {
        return null;
    }

    const IpamDataWrapperComponent: FC<WfoIpamDataWrapperProps> =
        ipamResourceType === IpamResourceType.ADDRESS
            ? WfoIpamAddress
            : WfoIpamPrefix;

    return (
        <IpamDataWrapperComponent>
            {(ipamData, dataFetchTrigger) => (
                <WfoExpandableField
                    isExpanded={isExpanded}
                    title={data.value}
                    onExpandedChange={handleExpand(dataFetchTrigger)}
                >
                    <WfoJsonCodeBlock data={ipamData ?? {}} isBasicStyle />
                </WfoExpandableField>
            )}
        </IpamDataWrapperComponent>
    );
};

export const ipamRenderFunction: (
    ipamResourceType: IpamResourceType,
) => ValueOverrideFunction = (ipamResourceType) => {
    const IpamDataComponent = (data: FieldValue) => (
        <>
            {Array.isArray(data.value) ? (
                data.value.map((value: FieldValue, index: number) => {
                    const copyOfData = { ...data };
                    copyOfData.value = value.toString(); // This will replace the array with the current value
                    return (
                        <SurfIpamData
                            key={index}
                            data={copyOfData}
                            ipamResourceType={ipamResourceType}
                        />
                    );
                })
            ) : (
                <SurfIpamData data={data} ipamResourceType={ipamResourceType} />
            )}
        </>
    );
    return IpamDataComponent;
};
