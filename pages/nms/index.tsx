import React from 'react';

import { useRouter } from 'next/router';

import {
    WfoPageUnauthorized,
    usePolicy,
} from '@orchestrator-ui/orchestrator-ui-components';

import { PolicyResourceSurf } from '@/configuration/policy-resources-surf';
import { PATH_NMS_CHASSIS } from '@/constants-surf';

export const IndexPage = () => {
    const router = useRouter();
    const { isAllowed } = usePolicy();

    if (!isAllowed(PolicyResourceSurf.NMS)) {
        return <WfoPageUnauthorized />;
    }

    router.push(PATH_NMS_CHASSIS);
};

export default IndexPage;
