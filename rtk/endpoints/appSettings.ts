import {
    BaseQueryTypes,
    orchestratorApi,
} from '@orchestrator-ui/orchestrator-ui-components';

import { CIM_APP_SETTINGS_ENDPOINT } from '@/constants-surf';
import {
    ApiName,
    CimAppSettings,
    CimAppSettingsFromApi,
    CimCacheTags,
    ImpactNotificationLevel,
} from '@/types';

const cimAppSettingsApi = orchestratorApi
    .enhanceEndpoints({ addTagTypes: [CimCacheTags.cimSettings] })
    .injectEndpoints({
        endpoints: (build) => ({
            getAppSettings: build.query<CimAppSettings, void>({
                query: () => CIM_APP_SETTINGS_ENDPOINT,
                extraOptions: {
                    apiName: ApiName.CIM,
                    baseQueryType: BaseQueryTypes.fetch,
                },
                transformResponse: (
                    response: CimAppSettingsFromApi,
                ): CimAppSettings => {
                    return {
                        defaultSendingLevel: response
                            ? response.default_sending_level
                            : ImpactNotificationLevel.NEVER,
                    };
                },
            }),
        }),
    });

export const { useGetAppSettingsQuery } = cimAppSettingsApi;
