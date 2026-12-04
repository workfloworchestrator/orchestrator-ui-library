import React, { FC } from 'react';

import { useTranslations } from 'next-intl';

import { css } from '@emotion/react';

import { WfoInformationModal, WfoMenuItem, useWfoMenu } from '@/components';
import WfoDiff from '@/components/WfoDiff/WfoDiff';
import { WfoThemeHelpers, useWithOrchestratorTheme } from '@/hooks';
import { WfoCode } from '@/icons';
import { State } from '@/types';

const getWfoFormInputsStyles = ({ theme }: WfoThemeHelpers) => ({
  contentStyle: css({
    width: '900px',
    maxHeight: '500px',
    overflow: 'auto',
    backgroundColor: theme.colors.backgroundBasePlain,
  }),
});

// The inputs are formatted as lines of JSON so the diff renders them as added lines, which keeps the JSON colouring
const toDiffText = (formInputs: State[] = []) =>
  formInputs.map((formInput) => JSON.stringify(formInput, null, 2)).join('\n');

// Inputs are worth showing when they hold a value: an empty state, or one with only empty values, has nothing to show
const hasValue = (value: unknown): boolean => {
  if (value === null || value === undefined || value === '') {
    return false;
  }
  if (typeof value === 'object') {
    return Object.values(value as Record<string, unknown>).some(hasValue);
  }
  return true;
};

const hasFormInputValues = (formInputs: State[] = []) =>
  formInputs.some((formInput) => Object.values(formInput).some(hasValue));

type WfoFormInputsModalProps = {
  formInputs?: State[];
  onClose: () => void;
};

type WfoFormInputsPopoverProps = {
  formInputs?: State[];
};

// The modal cannot live in the menu item: the menu's items disappear when the menu closes
const WfoFormInputsModal: FC<WfoFormInputsModalProps> = ({ formInputs, onClose }) => {
  const { contentStyle } = useWithOrchestratorTheme(getWfoFormInputsStyles);

  return (
    <WfoInformationModal title="" onClose={onClose} maxWidth={950}>
      <div css={contentStyle}>
        <WfoDiff oldText="" newText={toDiffText(formInputs)} syntax="javascript" />
      </div>
    </WfoInformationModal>
  );
};

// Renders nothing when the schedule has no form inputs with a value
export const WfoFormInputsPopover: FC<WfoFormInputsPopoverProps> = ({ formInputs }) => {
  const t = useTranslations('metadata.scheduledTasks');
  const { openModal, closeModal } = useWfoMenu();

  if (!hasFormInputValues(formInputs)) {
    return null;
  }

  const handleShowFormInputsClick = () =>
    openModal(<WfoFormInputsModal formInputs={formInputs} onClose={closeModal} />);

  return (
    <WfoMenuItem icon={WfoCode} onClick={handleShowFormInputsClick}>
      {t('showFormInputs')}
    </WfoMenuItem>
  );
};
