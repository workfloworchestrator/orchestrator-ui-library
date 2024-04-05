import React, { FC, useContext, useState } from 'react';

import Link from 'next/link';

import {
    FieldValue,
    WfoExpandableField,
    WfoJsonCodeBlock,
} from '@orchestrator-ui/orchestrator-ui-components';

import { SurfConfigContext } from '@/contexts';
import {
    useLazyGetImsNodeByIdQuery,
    useLazyGetImsServiceByImsServiceIdQuery,
} from '@/rtk';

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

    const [getImsNodeDetail, { data: imsNodeDetail }] =
        useLazyGetImsNodeByIdQuery();
    const [getImsCircuitDetail, { data: imsCircuitDetail }] =
        useLazyGetImsServiceByImsServiceIdQuery();

    const [isExpanded, setIsExpanded] = useState(false);

    const handleExpand = (updatedIsExpanded: boolean) => {
        setIsExpanded(updatedIsExpanded);

        if (updatedIsExpanded && data.value) {
            imsResourceType === ImsResourceType.CIRCUIT
                ? getImsCircuitDetail(data.value.toString())
                : getImsNodeDetail(data.value.toString());
        }
    };

    if (!data.value) {
        return null;
    }

    const imsLink = `${imsBaseUrl}/form/${imsResourceType}/${data.value}`;

    const imsDetailValue =
        imsResourceType === ImsResourceType.CIRCUIT
            ? imsCircuitDetail
            : imsNodeDetail;

    return (
        <WfoExpandableField
            isExpanded={isExpanded}
            title={
                <Link href={imsLink} target="_blank">
                    {data.value}
                </Link>
            }
            onExpandedChange={handleExpand}
        >
            <WfoJsonCodeBlock data={imsDetailValue ?? {}} isBasicStyle />
        </WfoExpandableField>
    );
};
