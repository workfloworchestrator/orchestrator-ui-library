import React, { FC } from 'react';

import { useTranslations } from 'next-intl';

import { EuiFieldSearch } from '@elastic/eui';

export type SurfWirelessSerialSearchProps = {
    value: string;
    onChange: (value: string) => void;
};

export const SurfWirelessSerialSearch: FC<SurfWirelessSerialSearchProps> = ({
    value,
    onChange,
}) => {
    const t = useTranslations('wireless.detail');

    return (
        <EuiFieldSearch
            placeholder={t('searchSerial')}
            aria-label={t('searchSerial')}
            value={value}
            onChange={(event) => onChange(event.target.value)}
            isClearable
            incremental
        />
    );
};
