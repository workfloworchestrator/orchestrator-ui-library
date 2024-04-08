import React, { FC, useContext, useState } from 'react';

import Link from 'next/link';

import {
    FieldValue,
    WfoExpandableField,
    WfoJsonCodeBlock,
} from '@orchestrator-ui/orchestrator-ui-components';

import {
    WfoImsCircuitDetail,
    WfoImsDataWrapperProps,
    WfoImsNodeDetail,
} from '@/components/WfoSubscriptionDetail/WfoImsData/WfoImsDataWrappers';
import { SurfConfigContext } from '@/contexts';

export enum ImsResourceType {
    CIRCUIT = 'circuit',
    NODE = 'node',
}

export type WfoImsDataProps = {
    data: FieldValue;
    imsResourceType: ImsResourceType;
};

export const WfoImsData: FC<WfoImsDataProps> = ({ data, imsResourceType }) => {
    const { imsBaseUrl } = useContext(SurfConfigContext);

    const [isExpanded, setIsExpanded] = useState(false);

    const handleExpand = (dataFetchTrigger: (imsId: string) => void) => {
        return (updatedIsExpanded: boolean) => {
            setIsExpanded(updatedIsExpanded);

            if (updatedIsExpanded && data.value) {
                dataFetchTrigger(data.value.toString());
            }
        };
    };

    if (!data.value) {
        return null;
    }

    const imsLink = `${imsBaseUrl}/form/${imsResourceType}/${data.value}`;

    const ImsDataWrapperComponent: FC<WfoImsDataWrapperProps> =
        imsResourceType === ImsResourceType.CIRCUIT
            ? WfoImsCircuitDetail
            : WfoImsNodeDetail;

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
