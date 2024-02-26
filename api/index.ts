/*
 * Copyright 2019-2024 SURF.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *         http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 *
 */
import { BaseApiClient } from '@orchestrator-ui/orchestrator-ui-components';

import { CIM_FORMS_ENDPOINT } from '@/constants-surf';
import { EmailServiceTicketPayload } from '@/types';

abstract class ApiClientInterface extends BaseApiClient {
    abstract cimStartForm: (
        formKey: string,
        userInputs: object[],
    ) => Promise<object>;
}

export class CimApiClient extends ApiClientInterface {
    cimStartForm = (
        formKey: string,
        userInputs: object[],
    ): Promise<EmailServiceTicketPayload> => {
        return this.postPutJson(
            `${CIM_FORMS_ENDPOINT}/${formKey}`,
            userInputs,
            'post',
            false,
            true,
        );
    };
}

export function getCimApiClient(apiEndPoint: string, accessToken?: string) {
    return new CimApiClient(apiEndPoint, accessToken);
}
