import React, { Ref, useImperativeHandle, useRef } from 'react';

import { EuiSpacer, EuiText } from '@elastic/eui';
import { upperCaseFirstChar } from '@orchestrator-ui/orchestrator-ui-components';

import { SurfEmailStep } from '@/components/SurfServiceTickets/SurfEmailList/SurfEmailStep';
import { SurfSendEmailButton } from '@/components/SurfServiceTickets/SurfEmailList/SurfSendEmailButton';
import { EmailListItem } from '@/types';

export type WfoStepListRef = {
    scrollToStep: (stepId: string) => void;
};

export type WfoEmailListProps = {
    stepListItems: EmailListItem[];
    onToggleExpandStepListItem: (EmailListItem: EmailListItem) => void;
    onTriggerExpandStepListItem: (EmailListItem: EmailListItem) => void;
};

type EmailGroup = {
    [key: string]: EmailListItem[];
};

export const SurfEmailList = React.forwardRef(
    (
        {
            stepListItems,
            onToggleExpandStepListItem,
            onTriggerExpandStepListItem,
        }: WfoEmailListProps,
        reference: Ref<WfoStepListRef>,
    ) => {
        const stepReferences = useRef(new Map<string, HTMLDivElement>());

        useImperativeHandle(reference, () => ({
            scrollToStep: async (stepId: string) => {
                // Applied a promise construction to wait for the browser to expand the step before scrolling
                try {
                    await new Promise((resolve, reject) => {
                        const foundStepListItem = stepListItems.find((value) =>
                            'stepId' in value.step
                                ? value.step.stepId === stepId
                                : false,
                        );

                        if (!foundStepListItem) {
                            return reject(undefined);
                        }

                        return resolve(
                            onTriggerExpandStepListItem(foundStepListItem),
                        );
                    });
                    stepReferences.current.get(stepId)?.scrollIntoView({
                        behavior: 'smooth',
                    });
                } catch {
                    console.error(
                        'Error scrolling to step with stepId ',
                        stepId,
                    );
                }
            },
        }));

        const getReferenceCallbackForStepId =
            (stepId: string) => (node: HTMLDivElement | null) => {
                if (node) {
                    stepReferences.current.set(stepId, node);
                } else if (stepId && stepReferences.current.has(stepId)) {
                    stepReferences.current.delete(stepId);
                }
            };

        const groupedStepListItems = stepListItems.reduce(
            (grouped: EmailGroup, emailListItem) => {
                const status = emailListItem.step.status;
                const groupIndex = status ? status.toUpperCase() : '';

                if (!grouped[groupIndex]) {
                    grouped[groupIndex] = [];
                }

                grouped[groupIndex].push(emailListItem);

                return grouped;
            },
            {},
        );

        return (
            <>
                {Object.entries(groupedStepListItems).map(([key, value]) => {
                    return (
                        <div key={`step-${key}`}>
                            <EuiText size="m">
                                <b>{upperCaseFirstChar(key)}</b>
                            </EuiText>
                            <EuiSpacer size="s" />
                            {value.map(
                                (emailListItem: EmailListItem, index) =>
                                    !emailListItem.isButton && (
                                        <div key={`step-${index}`}>
                                            <SurfEmailStep
                                                ref={getReferenceCallbackForStepId(
                                                    'stepId' in
                                                        emailListItem.step
                                                        ? emailListItem.step
                                                              .stepId
                                                        : '',
                                                )}
                                                onToggleStepDetail={() =>
                                                    onToggleExpandStepListItem(
                                                        emailListItem,
                                                    )
                                                }
                                                emailListItem={emailListItem}
                                            />
                                            <EuiSpacer />
                                        </div>
                                    ),
                            )}
                            {value.map(
                                (emailListItem: EmailListItem, index: number) =>
                                    emailListItem.isButton && (
                                        <SurfSendEmailButton
                                            key={`button-${index}`}
                                            emailListItem={emailListItem}
                                        />
                                    ),
                            )}
                            <EuiSpacer size="xxl" />
                        </div>
                    );
                })}
            </>
        );
    },
);
SurfEmailList.displayName = 'WfoEmailList';
