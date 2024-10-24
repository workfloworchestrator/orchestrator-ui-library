import React, { FC } from 'react';

import Link from 'next/link';

import { PATH_NMS_SERVICES } from '@/constants-surf';

export type SurfPortDescriptionProps = {
    description: string;
    isLinkMember: boolean;
    subscriptionId: string;
};

export const SurfPortDescription: FC<SurfPortDescriptionProps> = ({
    description,
    isLinkMember,
    subscriptionId,
}) => {
    const descriptionText = isLinkMember
        ? `Link member: ${description}`
        : description;

    return (
        <Link href={`${PATH_NMS_SERVICES}/${subscriptionId}`}>
            {descriptionText}
        </Link>
    );
};
