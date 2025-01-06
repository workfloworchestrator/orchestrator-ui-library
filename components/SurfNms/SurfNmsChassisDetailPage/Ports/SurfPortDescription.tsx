import React, { FC } from 'react';

import Link from 'next/link';

import { PATH_NMS_SERVICES } from '@/constants-surf';

export type SurfPortDescriptionProps = {
    description: string; // todo can be null -- http://localhost:3001/nms/chassis/aciddev2?activeTab=ports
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

    // const descriptionText = isLinkMember
    //     ? `Link member: ${description}`
    //     : description;
    //
    // if (!subscriptionId) {
    //     return descriptionText;
    // }
    //
    // return (
    //     <Link href={`${PATH_NMS_SERVICES}/${subscriptionId}`}>
    //         {descriptionText}
    //     </Link>
    // );
};
