import React from 'react';
import type { ReactElement, ReactNode } from 'react';

import { useTranslations } from 'next-intl';
import { useRouter } from 'next/router';

import { EuiSpacer, EuiTab } from '@elastic/eui';

import { WfoContentHeader } from '@/components/WfoContentHeader/WfoContentHeader';
import { WfoTabs } from '@/components/WfoTabs';

interface MetadataLayoutProps {
  children: ReactNode;
  tabs?: MetaDataTab[];
  // Rendered at the right of the page title, e.g. the button to add a schedule
  extraHeaderContent?: ReactElement;
}

export interface MetaDataTab {
  id: number;
  translationKey: string;
  path: string;
}

export const metaDataTabs: MetaDataTab[] = [
  {
    id: 1,
    translationKey: 'products',
    path: '/metadata/products',
  },
  {
    id: 2,
    translationKey: 'productBlocks',
    path: '/metadata/productblocks',
  },
  {
    id: 3,
    translationKey: 'resourceTypes',
    path: '/metadata/resource-types',
  },
  {
    id: 4,
    translationKey: 'workflows',
    path: '/metadata/workflows',
  },
  {
    id: 5,
    translationKey: 'tasks',
    path: '/metadata/tasks',
  },
  {
    id: 6,
    translationKey: 'scheduledTasks',
    path: '/metadata/scheduled-tasks',
  },
];

export const WfoMetadataPageLayout = ({ children, tabs = metaDataTabs, extraHeaderContent }: MetadataLayoutProps) => {
  const router = useRouter();
  const t = useTranslations('metadata');
  const currentPath = router.pathname;

  return (
    <>
      <WfoContentHeader title={t('title')}>{extraHeaderContent}</WfoContentHeader>

      <WfoTabs>
        {tabs.map(({ id, translationKey: name, path }) => (
          <EuiTab key={id} isSelected={path === currentPath} onClick={() => router.push(path)}>
            {t(`tabs.${name}`)}
          </EuiTab>
        ))}
      </WfoTabs>
      <EuiSpacer size="l" />
      {children}
    </>
  );
};
