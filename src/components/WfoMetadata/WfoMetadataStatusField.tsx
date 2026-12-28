import React, { FC, useState } from 'react';

import { useTranslations } from 'next-intl';

import { WfoChevronDown } from '@/icons';
import { ProductLifecycleStatus } from '@/types';
import { WfoButton, WfoFlexGroup, WfoPopoverPopup, WfoPopoverRoot, WfoPopoverTrigger } from '@/ui';

import { WfoProductStatusBadge } from '../WfoBadges';
import styles from './WfoMetadataStatusField.module.css';

interface WfoMetadataStatusFieldProps {
  onSave: (updatedStatus: ProductLifecycleStatus) => void;
  currentStatus: ProductLifecycleStatus;
}

export const WfoMetadataStatusField: FC<WfoMetadataStatusFieldProps> = ({ onSave, currentStatus }) => {
  const t = useTranslations('common');
  const [isPopoverOpen, setPopover] = useState<boolean>(false);
  const button = (
    <WfoButton
      variant="ghost"
      icon={<WfoChevronDown color="currentColor" />}
      iconPosition="end"
      className={styles.statusButton}
    >
      <WfoProductStatusBadge status={currentStatus} />
    </WfoButton>
  );

  const handleOnSelectOption = (updatedStatus: ProductLifecycleStatus) => {
    setPopover(false);
    onSave(updatedStatus);
  };

  const setNewStatusBadges = () =>
    Object.values(ProductLifecycleStatus).map((productStatus) => (
      <WfoButton key={productStatus} variant="ghost" onClick={() => handleOnSelectOption(productStatus)}>
        <WfoProductStatusBadge status={productStatus} />
      </WfoButton>
    ));

  return (
    <WfoPopoverRoot open={isPopoverOpen} onOpenChange={setPopover}>
      <WfoPopoverTrigger render={button} />
      <WfoPopoverPopup align="start" padding={100} aria-label={t('productStatus')}>
        <WfoFlexGroup gap={0} isResponsive={false}>
          {setNewStatusBadges()}
        </WfoFlexGroup>
      </WfoPopoverPopup>
    </WfoPopoverRoot>
  );
};

export default WfoMetadataStatusField;
