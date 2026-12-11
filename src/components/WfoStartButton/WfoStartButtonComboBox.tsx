import React, { useRef, useState } from 'react';

import { useTranslations } from 'next-intl';

import { useGetOrchestratorConfig } from '@/hooks';
import { WfoChevronDown, WfoLockFilled, WfoPlusCircleFill } from '@/icons';
import { ProductLifecycleStatus, StartComboBoxOption } from '@/types';
import {
  WfoButton,
  WfoFlexGroup,
  WfoHighlight,
  WfoPopoverPopup,
  WfoPopoverRoot,
  WfoPopoverTrigger,
  WfoSelectable,
  WfoTooltip,
} from '@/ui';
import { getProductLifecycleStatus } from '@/utils';

export type WfoStartButtonComboBoxProps = {
  buttonText: string;
  options: StartComboBoxOption[];
  onOptionChange: (selectedOption: StartComboBoxOption) => void;
  /** Replaces the default search: receives all options and the search value, returns the options to show */
  optionsFilter?: (options: StartComboBoxOption[], searchValue: string) => StartComboBoxOption[];
  isProcess: boolean;
  className?: string;
  selectedProductStatus?: ProductLifecycleStatus;
  setSelectedProductStatus?: (status: ProductLifecycleStatus) => void;
};

export const WfoStartButtonComboBox = ({
  buttonText,
  options,
  onOptionChange,
  optionsFilter,
  isProcess,
  className,
  selectedProductStatus,
  setSelectedProductStatus,
}: WfoStartButtonComboBoxProps) => {
  const t = useTranslations('common');
  const { startWorkflowFilters } = useGetOrchestratorConfig();
  const [isPopoverOpen, setPopoverOpen] = useState(false);
  const [isStatusPopoverOpen, setStatusPopoverOpen] = useState(false);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const renderComboBoxOption = (option: StartComboBoxOption, searchValue: string) => {
    const label = <WfoHighlight text={option.label} search={searchValue} />;
    if (!option.disabled) {
      return label;
    }
    return (
      <WfoTooltip content={t('disabledInsufficientRights')}>
        <WfoFlexGroup alignItems="center" gap={50} isResponsive={false}>
          <span aria-hidden="true">
            <WfoLockFilled />
          </span>
          {label}
        </WfoFlexGroup>
      </WfoTooltip>
    );
  };

  const handleOptionSelect = (option: StartComboBoxOption) => {
    setPopoverOpen(false);
    onOptionChange(option);
  };

  const handleProductStatusSelect = (productStatus: string) => {
    setSelectedProductStatus?.(getProductLifecycleStatus(productStatus));
    setStatusPopoverOpen(false);
  };

  /** Starts in the search field. On touch the popup gets the focus, so the keyboard does not cover the list. */
  const getInitialFocus = (openType: string) => (openType === 'touch' ? true : searchInputRef.current);

  const renderEmptyMessage = (searchValue: string) =>
    searchValue ?
      t.rich('noMatchingOptions', { searchValue, strong: (chunks) => <strong>{chunks}</strong> })
    : t('noItemsFound');

  return (
    <WfoPopoverRoot open={isPopoverOpen} onOpenChange={setPopoverOpen}>
      <WfoPopoverTrigger
        render={
          <WfoButton icon={<WfoPlusCircleFill color="currentColor" />} isFullWidth={isProcess}>
            {buttonText}
          </WfoButton>
        }
      />
      <WfoPopoverPopup aria-label={buttonText} initialFocus={getInitialFocus}>
        {startWorkflowFilters && setSelectedProductStatus && (
          <WfoFlexGroup justifyContent="end" gap={0}>
            <WfoPopoverRoot open={isStatusPopoverOpen} onOpenChange={setStatusPopoverOpen}>
              <WfoPopoverTrigger
                render={
                  <WfoButton
                    variant="ghost"
                    size="xsmall"
                    icon={<WfoChevronDown width={18} height={18} color="currentColor" />}
                    iconPosition="end"
                  >
                    <b>{selectedProductStatus ?? ProductLifecycleStatus.ACTIVE}</b>
                  </WfoButton>
                }
              />
              <WfoPopoverPopup align="end" aria-label={t('productStatus')}>
                <WfoFlexGroup direction="column" alignItems="start" gap={0}>
                  {startWorkflowFilters.map((productStatus) => (
                    <WfoButton
                      key={productStatus}
                      variant="ghost"
                      size="xsmall"
                      onClick={() => handleProductStatusSelect(productStatus)}
                    >
                      {productStatus}
                    </WfoButton>
                  ))}
                </WfoFlexGroup>
              </WfoPopoverPopup>
            </WfoPopoverRoot>
          </WfoFlexGroup>
        )}
        <WfoSelectable<StartComboBoxOption>
          className={className}
          options={options}
          onOptionSelect={handleOptionSelect}
          renderOption={renderComboBoxOption}
          filterOptions={optionsFilter}
          searchPlaceholder={t('filterOptions')}
          clearSearchLabel={t('clearSearchInput')}
          emptyMessage={renderEmptyMessage}
          maxHeight={200}
          searchInputRef={searchInputRef}
        />
      </WfoPopoverPopup>
    </WfoPopoverRoot>
  );
};
