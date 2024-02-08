import {EuiSpacer, EuiTitle, EuiPanel} from "@elastic/eui";
import React from "react";
import {CreateForm} from "@orchestrator-ui/orchestrator-ui-components";
import {CreateServiceTicketPayload, ServiceTicketUserInput} from "@/types";
import {useCreateServiceTicket} from "@/hooks/modifyResourceHooks";
import {useRouter} from "next/router";
import {useTranslations} from "next-intl";
import {PATH_SERVICE_TICKETS} from "@/constants-surf";

export const WfoServiceTicketCreatePage = () => {
    const t = useTranslations("cim.serviceTickets");
    const { mutate } = useCreateServiceTicket();
    const router = useRouter();


    const handleSubmit = async (userInputs: ServiceTicketUserInput) => {
        const ticket: CreateServiceTicketPayload = {
            ims_pw_id: userInputs.ims_ticket.name,
            jira_ticket_id: userInputs.jira_ticket.ticket_id,
            title_nl: userInputs.jira_ticket.summary,
            type: userInputs.ticket_type,
        };
        mutate(ticket);
    };
    const handleCancel = () => router.replace(PATH_SERVICE_TICKETS)

    return (
        <>
            <EuiSpacer size="s"/>
            <EuiTitle size="l">
                <h1> {t("newServiceTicket")}</h1>
            </EuiTitle>
            <EuiSpacer/>
            <EuiPanel>
                <CreateForm formKey="create_ticket_form" handleSubmit={handleSubmit} handleCancel={handleCancel}/>
            </EuiPanel>
        </>
    );
};
