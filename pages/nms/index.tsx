import React from 'react';

import { useRouter } from 'next/router';

import {
    PolicyResource,
    WfoPageUnauthorized,
    usePolicy,
} from '@orchestrator-ui/orchestrator-ui-components';

import { PATH_NMS_CHASSIS } from '@/constants-surf';

export const IndexPage = () => {
    const router = useRouter();
    const { isAllowed } = usePolicy();

    if (!isAllowed(PolicyResource.NAVIGATION_METADATA)) {
        //Todo: change to PolicyResource.NAVIGATION_NMS
        return <WfoPageUnauthorized />;
    }

    router.push(PATH_NMS_CHASSIS);
};

export default IndexPage;
