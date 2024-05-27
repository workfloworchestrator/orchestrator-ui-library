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
        <SurfIpamData data={data} ipamResourceType={ipamResourceType} />
    );
    return IpamDataComponent;
};
