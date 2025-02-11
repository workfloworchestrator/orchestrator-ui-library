import type { FC } from 'react';
import React from 'react';

import {
    ApiResult,
    INVISIBLE_CHARACTER,
    Subscription,
    UseQuery,
    WfoInlineNoteEdit,
    useStartProcessMutation,
} from '@orchestrator-ui/orchestrator-ui-components';

import { useUpdateChassisNoteOptimisticMutation } from '@/rtk/endpoints/chassisListMutation';
import { NmsChassisResponse } from '@/rtk/endpoints/nmsChassis';
import { NmsChassisDetail } from '@/types';

interface SurfNmsChassisNoterEditProps {
    subscriptionId: Subscription['subscriptionId'];
    onlyShowOnHover?: boolean;
    graphqlQueryVariables: Record<string, unknown>;
    useQuery: UseQuery<NmsChassisResponse, NmsChassisDetail>;
}

export const SurfNmsChassisNoteEdit: FC<SurfNmsChassisNoterEditProps> = ({
    subscriptionId,
    onlyShowOnHover = false,
    graphqlQueryVariables,
    useQuery,
}) => {
    const { selectedItem } = useQuery(graphqlQueryVariables, {
        selectFromResult: (result: ApiResult<NmsChassisResponse>) => ({
            selectedItem: result?.data?.chassis?.find(
                (sub: NmsChassisDetail) =>
                    sub.subscriptionId === subscriptionId,
            ),
        }),
    });
    const queryName = useQuery().endpointName;
    const [startProcess] = useStartProcessMutation();
    const [updateSubscription] = useUpdateChassisNoteOptimisticMutation();

    const triggerNoteModifyWorkflow = (note: string) => {
        const noteModifyPayload = [
            { subscription_id: subscriptionId },
            { note: note === INVISIBLE_CHARACTER ? '' : note },
        ];
        startProcess({
            workflowName: 'modify_note',
            userInputs: noteModifyPayload,
        });

        updateSubscription({
            queryName: queryName ?? '',
            subscriptionId: subscriptionId,
            graphQlQueryVariables: graphqlQueryVariables,
            note: note,
        });
    };

    return (
        <WfoInlineNoteEdit
            value={
                selectedItem?.note?.trim()
                    ? selectedItem.note
                    : INVISIBLE_CHARACTER
            }
            onlyShowOnHover={onlyShowOnHover}
            triggerNoteModifyWorkflow={triggerNoteModifyWorkflow}
        />
    );
};
