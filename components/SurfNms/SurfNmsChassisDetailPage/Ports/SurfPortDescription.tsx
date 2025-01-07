import React, { FC } from 'react';

import { useTranslations } from 'next-intl';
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
        isLinkMember ? `${t('linkMember')}: ${description}` : description;
    const t = useTranslations('nms.chassis.detail.ports');

    if (!subscriptionId && !description) {
        return t('noSubscriptionFound');
    }

    if (subscriptionId && !description) {
        return (
            <Link href={`${PATH_NMS_SERVICES}/${subscriptionId}`}>
                {t('noSubscriptionDescription')}
            </Link>
        );
    }

    if (!subscriptionId && description) {
        return getDescriptionText(description, isLinkMember);
    }

    return (
        <Link href={`${PATH_NMS_SERVICES}/${subscriptionId}`}>
            {getDescriptionText(description, isLinkMember)}
        </Link>
    );
};
