import {
    BackgroundJobLog,
    CimAppSettings,
    CustomerWithEmailsMesssages,
    DescriptionListItem,
    Email,
    IMSCircuit,
    Impact,
    ImpactNotificationLevel,
    ImpactTableColumns,
    ImpactTableExpandedRowColumns,
    ImpactTableExpandedRowData,
    ImpactedCustomer,
    ImpactedCustomerRelation,
    ImpactedObject,
    InformedCustomersWithIndex,
    ServiceTicketProcessState,
    ServiceTicketWithDetails,
} from '@/types';

export const abortEnabledValues: ServiceTicketProcessState[] = [
    ServiceTicketProcessState.OPEN_RELATED,
    ServiceTicketProcessState.OPEN_ACCEPTED,
];

export const acceptImpactEnabledValues: ServiceTicketProcessState[] = [
    ServiceTicketProcessState.OPEN_RELATED,
    ServiceTicketProcessState.OPEN_ACCEPTED,
];

export const impactLevelPriority = {
    [Impact.UNKNOWN]: -1,
    [Impact.NO_IMPACT]: 0,
    [Impact.REDUCED_REDUNDANCY]: 1,
    [Impact.RESILIENCE_LOSS]: 2,
    [Impact.DOWN]: 3,
};

const minlPriority = {
    [ImpactNotificationLevel.REDUCED_REDUNDANCY]: 1,
    [ImpactNotificationLevel.RESILIENCE_LOSS]: 2,
    [ImpactNotificationLevel.DOWN]: 3,
    [ImpactNotificationLevel.NEVER]: 4,
};

export const getImpactLevelPriority = (impact: Impact) => {
    return impactLevelPriority[impact] ?? -1;
};

const getMinlPriority = (minl: ImpactNotificationLevel) => {
    return minlPriority[minl];
};

export const calculateIsCustomerInformed = (
    sendingLevel: ImpactNotificationLevel,
    acceptedImpact: Impact,
): boolean => {
    return (
        getImpactLevelPriority(acceptedImpact) >= getMinlPriority(sendingLevel)
    );
};

export const getMinlIfCustomerHasMinl = (
    minimalImpactLevel: ImpactNotificationLevel | null,
    defaultSendingLevel: ImpactNotificationLevel,
) => {
    return minimalImpactLevel ?? defaultSendingLevel;
};

// Calculate the data for a single row for the impact table.
export const getImpactTableExpandedRowData = (
    impactedObject: ImpactedObject,
    cimDefaultSendingLevel: ImpactNotificationLevel,
): ImpactTableExpandedRowData => {
    const allCustomers = [
        {
            customer: impactedObject.owner_customer,
            relation: ImpactedCustomerRelation.OWNER,
            contacts: impactedObject.owner_customer_contacts,
        },
        ...impactedObject.related_customers.map((object) => ({
            customer: object.customer,
            relation: ImpactedCustomerRelation.RELATED,
            contacts: object.contacts,
        })),
    ];

    const expandedRowData: ImpactTableExpandedRowColumns[] = allCustomers.map(
        (object) => {
            const acceptedImpact =
                impactedObject.impact_override ??
                impactedObject.impact_aggregate;
            const customerMinl = object.customer.customer_minl;

            const sendingLevel = getMinlIfCustomerHasMinl(
                customerMinl,
                cimDefaultSendingLevel,
            );

            const isCustomerInformed: boolean = calculateIsCustomerInformed(
                sendingLevel,
                acceptedImpact,
            );

            return {
                customer: object.customer,
                relation: object.relation,
                contacts: object.contacts,
                effectiveImpact: acceptedImpact,
                minl: customerMinl,
                effectiveNotification: sendingLevel,
                isCustomerInformed: isCustomerInformed,
            };
        },
    );

    const informedCustomers: ImpactedCustomer[] = expandedRowData
        .filter((c) => c.isCustomerInformed)
        .map((c) => c.customer);

    return {
        expandedRowData,
        informedCustomers,
    };
};

export const makeDescriptionListItem = (
    attr: string,
    jsonValue: string,
): DescriptionListItem => {
    switch (attr) {
        case 'circuits': {
            const ciruitNames = JSON.parse(jsonValue).map(
                (circuit: IMSCircuit) =>
                    `"${circuit.ims_circuit_name || '???'}"`,
            );
            ciruitNames.sort();
            return {
                title: 'circuits',
                description: `[${ciruitNames.join(', ')}]`,
            };
        }
        case 'subscription_info': {
            const subscriptionDescription =
                JSON.parse(jsonValue).description || '???';
            return {
                title: 'description',
                description: subscriptionDescription,
            };
        }
        default:
            return { title: attr, description: jsonValue };
    }
};

export const mapBackgroundLogToColumns = (data: BackgroundJobLog[]) => {
    return data.map(({ entry_time, process_state, message, context }) => ({
        entryTime: entry_time,
        processState: process_state,
        message,
        context,
    }));
};

export const getInformedCustomersWithIndex = (
    serviceTicket?: ServiceTicketWithDetails,
    cimSettings?: CimAppSettings,
) => {
    if (!serviceTicket || !cimSettings) {
        return [];
    }
    return serviceTicket.impacted_objects
        .filter((object) => object.subscription_id !== null)
        .map((object, index) => {
            const expandedImpactTableRowData = getImpactTableExpandedRowData(
                object,
                cimSettings.defaultSendingLevel,
            );
            return {
                informedCustomers: expandedImpactTableRowData.informedCustomers,
                impactedObjectIndex: index,
            };
        });
};

export const getUniqueCustomersFromEmails = (emails: Email[]) => {
    const uniqueCustomersMap = new Map();
    emails.map((email) => {
        uniqueCustomersMap.set(email.customer.customer_id, {
            customer: email.customer,
            to: email.to,
            messages: [],
        });
    });
    const uniqueCustomersArray: CustomerWithEmailsMesssages[] = Array.from(
        uniqueCustomersMap.values(),
    );

    emails.map((email) => {
        const customer = uniqueCustomersArray.find(
            (customer) =>
                customer.customer.customer_id === email.customer.customer_id,
        );
        if (customer) {
            customer.messages.push(email.message);
        }
    });
    return uniqueCustomersArray;
};

export const mapImpactedObjectsToImpactTableColumns = (
    input: ImpactedObject[],
    informCustomersWithIndex: InformedCustomersWithIndex[],
    showImpactOverride: boolean,
): ImpactTableColumns[] => {
    return input
        .filter((object) => object.subscription_id !== null)
        .map((object, index) => {
            const informedCustomers = informCustomersWithIndex[index];
            const imsCalculatedImpact = object.impact_aggregate;
            return {
                subscriptionId: object.subscription_id,
                subscriptionDescription: object.subscription_description,
                affectedCustomers: object.related_customers.length + 1,
                informedCustomers: informedCustomers.informedCustomers.length,
                imsCalculatedImpact: {
                    label: imsCalculatedImpact,
                    sortableValue: getImpactLevelPriority(imsCalculatedImpact),
                },
                impactOverride: {
                    label: object.impact_override,
                    sortableValue: getImpactLevelPriority(
                        object.impact_override,
                    ),
                },
                showImpactOverride: showImpactOverride,
                impactedObjectIndex: index,
            };
        });
};
