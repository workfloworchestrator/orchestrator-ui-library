import {
    SortOrder,
    WfoDataSorting,
} from '@orchestrator-ui/orchestrator-ui-components';

import {
    BackgroundJobLog,
    DescriptionListItem,
    IMSCircuit,
    Impact,
    ImpactNotificationLevel,
    ImpactedCustomerRelation,
    ImpactedCustomersTableColumns,
    ImpactedCustomersTableData,
    ImpactedObject,
    ServiceTicketProcessState,
} from '@/types';

export const abortEnabledValues: ServiceTicketProcessState[] = [
    ServiceTicketProcessState.OPEN_RELATED,
    ServiceTicketProcessState.OPEN_ACCEPTED,
    ServiceTicketProcessState.OPEN,
];

export const acceptImpactEnabledValues: ServiceTicketProcessState[] = [
    ServiceTicketProcessState.OPEN_RELATED,
    ServiceTicketProcessState.OPEN_ACCEPTED,
];

const impactLevelPriority = {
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

const getImpactLevelPriority = (impact: Impact) => {
    return impactLevelPriority[impact];
};

const getMinlPriority = (minl: ImpactNotificationLevel) => {
    return minlPriority[minl];
};

// const impactLevelPriority = [
//     // Impact.NEVER,
//     Impact.NO_IMPACT,
//     Impact.REDUCED_REDUNDANCY,
//     Impact.RESILIENCE_LOSS,
//     Impact.DOWN,
// ];

// export const getImpactedObjectPriority = (impact: Impact) => {
//     return impactLevelPriority.indexOf(impact);
// };

// export const convertApiToUiImpactLevel = (
//     apiImpactLevel?: MinimumImpactNotificationLevel,
// ) => {
//     switch (apiImpactLevel) {
//         // case MinimumImpactNotificationLevel.NEVER:
//         //     return Impact.NEVER;
//         case MinimumImpactNotificationLevel.REDUCED_REDUNDANCY:
//             return Impact.REDUCED_REDUNDANCY;
//         case MinimumImpactNotificationLevel.RESILIENCE_LOSS:
//             return Impact.RESILIENCE_LOSS;
//         case MinimumImpactNotificationLevel.DOWN:
//             return Impact.DOWN;
//         default:
//             return null;
//     }
// };

// export const getMinlForCustomer = (
//     customerId: string,
//     apiMinl: ImpactNotificationLevel,
// ) => {
//     return convertApiToUiImpactLevel(apiMinl);
// };

export const calculateInformCustomer = (
    sendingLevel: ImpactNotificationLevel,
    acceptedImpact: Impact,
): boolean => {
    return (
        // getImpactedObjectPriority(acceptedImpact) >= getImpactedObjectPriority(sendingLevel)
        getImpactLevelPriority(acceptedImpact) >= getMinlPriority(sendingLevel)
    );
};

// export const calculateSendingLevel = (
//     minimalImpactLevel: Impact | null,
//     defaultSendingLevel: Impact,
// ) => {
//     return minimalImpactLevel ?? defaultSendingLevel;
// };

export const getMinlIfCustomerHasMinl = (
    minimalImpactLevel: ImpactNotificationLevel | null,
    defaultSendingLevel: ImpactNotificationLevel,
) => {
    return minimalImpactLevel ?? defaultSendingLevel;
};

export const getImsCalculatedImpact = (object: ImpactedObject) => {
    const { ims_circuits } = object;

    return ims_circuits.reduce((highest, current) => {
        // const highestIndex = impactLevelPriority.indexOf(highest);
        const highestIndex = getImpactLevelPriority(highest);
        // const currentIndex = impactLevelPriority.indexOf(current.impact);
        const currentIndex = getImpactLevelPriority(current.impact);
        return currentIndex > highestIndex ? current.impact : highest;
    }, ims_circuits[0].impact);
};

export const getImpactedCustomersTableData = (
    impactedObject: ImpactedObject,
    cimDefaultSendingLevel: ImpactNotificationLevel,
): ImpactedCustomersTableData => {
    const customerTableColumns: ImpactedCustomersTableColumns[] = [];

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

    allCustomers.map((object) => {
        const acceptedImpact =
            impactedObject.impact_override ??
            getImsCalculatedImpact(impactedObject);
        // const customerMinl = getMinlForCustomer(
        //     object.customer.customer_id,
        //     object.customer.customer_minl,
        // );
        const customerMinl = object.customer.customer_minl;

        // const sendingLevel = calculateSendingLevel(
        //     customerMinl,
        //     cimDefaultSendingLevel,
        // );

        const sendingLevel = getMinlIfCustomerHasMinl(
            customerMinl,
            cimDefaultSendingLevel,
        );

        const informCustomer: boolean = calculateInformCustomer(
            sendingLevel,
            acceptedImpact,
        );
        customerTableColumns.push({
            customer: object.customer,
            relation: object.relation,
            contacts: object.contacts,
            acceptedImpact: acceptedImpact,
            minl: customerMinl,
            sendingLevel: sendingLevel,
            informCustomer: informCustomer,
        });
    });
    const informCustomersCount = customerTableColumns.filter(
        (column) => column.informCustomer,
    ).length;
    return {
        columns: customerTableColumns,
        informCustomers: informCustomersCount,
        imsCircuits: impactedObject.ims_circuits,
    };
};

export const makeDescriptionListItem = (
    attr: string,
    jsonValue: string,
): DescriptionListItem => {
    switch (attr) {
        case 'circuits':
            const ciruitNames = JSON.parse(jsonValue).map(
                (circuit: IMSCircuit) =>
                    `"${circuit.ims_circuit_name || '???'}"`,
            );
            ciruitNames.sort();
            return {
                title: 'circuits',
                description: `[${ciruitNames.join(', ')}]`,
            };
        case 'subscription_info':
            const subscriptionDescription =
                JSON.parse(jsonValue).description || '???';
            return {
                title: 'description',
                description: subscriptionDescription,
            };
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

export const sortData = <T>(data: T[], dataSorting: WfoDataSorting<T>) => {
    return data?.sort((a: T, b: T) => {
        const aValue = a[dataSorting.field];
        const bValue = b[dataSorting.field];

        if (aValue === bValue) {
            return 0;
        }
        if (aValue === null || aValue === undefined) {
            return 1;
        }
        if (bValue === null || bValue === undefined) {
            return -1;
        }
        if (aValue > bValue) {
            return dataSorting.sortOrder === SortOrder.ASC ? 1 : -1;
        }
        return dataSorting.sortOrder === SortOrder.ASC ? -1 : 1;
    });
};
