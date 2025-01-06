import React, { FC } from 'react';

import Link from 'next/link';

import { PATH_NMS_SERVICES } from '@/constants-surf';

export type SurfPortDescriptionProps = {
    description: string;
    isLinkMember: boolean;
    subscriptionId: string | null;
};

export const SurfPortDescription: FC<SurfPortDescriptionProps> = ({
    description,
    isLinkMember,
    subscriptionId,
}) => {
    const getDescriptionText = (description: string, isLinkMember: boolean) =>
        isLinkMember ? `Link member: ${description}` : description;

    switch (true) {
        case !!subscriptionId && !!description:
            return (
                <Link href={`${PATH_NMS_SERVICES}/${subscriptionId}`}>
                    {getDescriptionText(description, isLinkMember)}
                </Link>
            );
        case !!subscriptionId && !description:
            return (
                <Link href={`${PATH_NMS_SERVICES}/${subscriptionId}`}>
                    No subscription description
                </Link>
            );
        case !subscriptionId && !description:
            return 'No subscription found';
        default:
            return getDescriptionText(description, isLinkMember);
    }
};
