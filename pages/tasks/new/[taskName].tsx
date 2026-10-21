import React from 'react';

import { useTranslations } from 'next-intl';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { SWRConfig } from 'swr';

import { WfoStartProcessPage } from '@orchestrator-ui/orchestrator-ui-components';

import { FIBER_PLANNED_WORK_TASK_PATH } from '@/constants-surf';
// The library registers its endpoints before this override is evaluated.
import '@/rtk/endpoints/forms';
import { getSelectedOloCircuitId } from '@/utils/startProcessUserInputs';

const StartTaskPage = () => {
    const router = useRouter();
    const t = useTranslations('tasks.fiberPlannedWork');
    const { taskName, olo_circuit_id } = router.query;

    if (!router.isReady) {
        return null;
    }

    if (taskName && typeof taskName === 'string') {
        if (taskName === FIBER_PLANNED_WORK_TASK_PATH) {
            const circuitId = getSelectedOloCircuitId(olo_circuit_id);

            return (
                <SWRConfig
                    key={`${taskName}:${circuitId ?? ''}`}
                    value={{ provider: () => new Map() }}
                >
                    {circuitId !== undefined && (
                        <p>
                            <Link href={`/tasks/new/${taskName}`}>
                                {t('chooseAnotherFiber')}
                            </Link>
                        </p>
                    )}
                    <WfoStartProcessPage isTask={true} processName={taskName} />
                </SWRConfig>
            );
        }

        return <WfoStartProcessPage isTask={true} processName={taskName} />;
    }

    return <div>Invalid arguments provided</div>;
};

export default StartTaskPage;
