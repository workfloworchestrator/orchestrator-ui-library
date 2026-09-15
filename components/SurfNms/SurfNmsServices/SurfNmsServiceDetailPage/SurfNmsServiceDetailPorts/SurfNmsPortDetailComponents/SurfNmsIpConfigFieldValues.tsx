import React, { FC } from 'react';

import { useTranslations } from 'next-intl';

import type { RenderableFieldValue } from '@orchestrator-ui/orchestrator-ui-components';

import { SurfKeyValueProductBlockSection } from '@/components';

import type { NmsIpConfigDetail, NmsPtpSubnetDetail } from '../types';

interface SurfNmsIpConfigFieldValuesProps {
    ipConfig: NmsIpConfigDetail;
}

/*
 * Key/value rows for the IP config tab of a port card. The values come from
 * the SAPSS block; the point-to-point subnets from its IPAM children.
 *
 * The field names are deliberately camelCase and not translated: they are
 * domain terms and the key/value row formats camelCase into readable labels.
 */
export const SurfNmsIpConfigFieldValues: FC<
    SurfNmsIpConfigFieldValuesProps
> = ({ ipConfig }) => {
    const t = useTranslations('nms.services.ports');

    const yesNo = (value: boolean) => (value ? t('yes') : t('no'));
    const subnet = (ptpSubnet?: NmsPtpSubnetDetail) =>
        ptpSubnet ? `${ptpSubnet.prefix} (${ptpSubnet.vrfLabel})` : '-';

    const fieldValues: RenderableFieldValue[] = [
        { field: 'bfd', value: yesNo(ipConfig.bfd) },
        ...(ipConfig.bfd
            ? [
                  {
                      field: 'bfdMinimumInterval',
                      value: ipConfig.bfdMinimumInterval ?? '-',
                  },
                  {
                      field: 'bfdMultiplier',
                      value: ipConfig.bfdMultiplier ?? '-',
                  },
              ]
            : []),
        { field: 'bgpExportPolicy', value: ipConfig.bgpExportPolicy },
        { field: 'bgpHashAlgorithm', value: ipConfig.bgpHashAlgorithm },
        {
            field: 'bgpSessionPriority',
            value: ipConfig.bgpSessionPriority,
        },
        { field: 'customerIpv4Mtu', value: ipConfig.customerIpv4Mtu },
        { field: 'customerIpv6Mtu', value: ipConfig.customerIpv6Mtu },
        { field: 'enableRouting', value: yesNo(ipConfig.enableRouting) },
        {
            field: 'gracefulRestart',
            value: yesNo(ipConfig.gracefulRestart),
        },
        { field: 'ptpIpv4Subnet', value: subnet(ipConfig.ptpIpv4Subnet) },
        { field: 'ptpIpv6Subnet', value: subnet(ipConfig.ptpIpv6Subnet) },
    ];

    return <SurfKeyValueProductBlockSection fieldValues={fieldValues} />;
};
