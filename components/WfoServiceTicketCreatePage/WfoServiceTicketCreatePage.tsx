import {EuiButton, EuiFlexGroup, EuiFlexItem, EuiHorizontalRule, EuiSpacer, EuiTitle} from "@elastic/eui";
import React from "react";
import {CreateForm, WfoXCircleFill} from "@orchestrator-ui/orchestrator-ui-components";
import {CreateServiceTicketPayload} from "@/types";
import {useCreateServiceTicket} from "@/hooks/modifyResourceHooks";
import {redirect} from "next/navigation";

export const WfoServiceTicketCreatePage = () => {
    // const {theme} = useOrchestratorTheme();
    // const {redirect, customApiClient} = useContext(ApplicationContext);
    const { mutate } = useCreateServiceTicket();


    const handleSubmit = async (userInputs: any) => {
        const ticket: CreateServiceTicketPayload = {
            ims_pw_id: userInputs.ims_ticket.name,
            jira_ticket_id: userInputs.jira_ticket.ticket_id,
            title_nl: userInputs.jira_ticket.summary,
            type: userInputs.ticket_type,
        };
        mutate(ticket).then(() => redirect("/tickets"));
    };

    return (
        <>
            <EuiSpacer size="s"/>
            <EuiFlexGroup>
                <EuiFlexItem>
                    <EuiTitle size="l">
                        <h1> New service ticket </h1>
                    </EuiTitle>
                </EuiFlexItem>
                <EuiFlexItem grow={false}>
                    <EuiButton color={"danger"} iconType={()=> <WfoXCircleFill color={"currentColor"}/>}> Cancel </EuiButton>
                </EuiFlexItem>
            </EuiFlexGroup>
            <CreateForm formKey="create_ticket_form" handleSubmit={handleSubmit} />
            <EuiHorizontalRule/>
        </>
    );
};
