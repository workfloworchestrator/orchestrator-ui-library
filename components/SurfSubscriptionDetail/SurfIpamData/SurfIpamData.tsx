import React, { FC, useState } from 'react';

import {
    FieldValue,
    RenderableFieldValue,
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
    value: FieldValue['value'] | RenderableFieldValue['value'];
    ipamResourceType: IpamResourceType;
};

export const SurfIpamData: FC<WfoIpamDataProps> = ({
    value,
    ipamResourceType,
}) => {
    const [isExpanded, setIsExpanded] = useState(false);

    if (!value) {
        return null;
    }

    const handleExpand =
        (dataFetchTrigger: (ipamId: string) => void) =>
        (updatedIsExpanded: boolean) => {
            setIsExpanded(updatedIsExpanded);

            if (updatedIsExpanded && value) {
                dataFetchTrigger(value.toString());
            }
        };

    const IpamDataWrapperComponent: FC<WfoIpamDataWrapperProps> =
        ipamResourceType === IpamResourceType.ADDRESS
            ? WfoIpamAddress
            : WfoIpamPrefix;

    return (
        <IpamDataWrapperComponent>
            {(ipamData, dataFetchTrigger) => (
                <WfoExpandableField
                    isExpanded={isExpanded}
                    title={value}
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
    const IpamDataComponent = (data: FieldValue | RenderableFieldValue) => (
        <>
            {Array.isArray(data.value) ? (
                data.value.map((value: FieldValue['field'], index: number) => {
                    return (
                        <SurfIpamData
                            key={index}
                            value={value}
                            ipamResourceType={ipamResourceType}
                        />
                    );
                })
            ) : (
                <SurfIpamData
                    value={data.value}
                    ipamResourceType={ipamResourceType}
                />
            )}
        </>
    );
    return IpamDataComponent;
};
