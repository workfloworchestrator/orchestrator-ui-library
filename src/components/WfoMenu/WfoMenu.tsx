import React, { FC, ReactNode, useState } from 'react';

import { useTranslations } from 'next-intl';

import { EuiButtonIcon, EuiContextMenuPanel, EuiPopover } from '@elastic/eui';

import { useOrchestratorTheme } from '@/hooks';
import { WfoDotsHorizontal } from '@/icons/WfoDotsHorizontal';

import { WfoMenuContext, WfoMenuContextValue } from './WfoMenuContext';
import { useWfoMenuModalHost } from './WfoMenuModalHost';

// A menu shaped like the Base UI Menu. The separator is our own design system part; the other two have EUI inside:
//   WfoMenu          -> Menu.Root + Menu.Trigger ("...") + Menu.Popup
//   WfoMenuItem      -> Menu.Item
//   WfoMenuSeparator -> Menu.Separator
// Moving to Base UI only changes the inside of these components.

export type WfoMenuProps = {
  children: ReactNode;
};

export const WfoMenu: FC<WfoMenuProps> = ({ children }) => {
  const { theme } = useOrchestratorTheme();
  const t = useTranslations('common');
  const [isOpen, setIsOpen] = useState(false);
  const [ownModal, setOwnModal] = useState<ReactNode>();
  const modalHost = useWfoMenuModalHost();

  const menu: WfoMenuContextValue = {
    closeMenu: () => setIsOpen(false),
    openModal: (modal) => {
      setIsOpen(false);
      if (modalHost) {
        modalHost.openModal(modal);
      } else {
        setOwnModal(modal);
      }
    },
    closeModal: () => (modalHost ? modalHost.closeModal() : setOwnModal(undefined)),
  };

  return (
    // The menu renders in a portal, but React still bubbles its clicks to the table row
    <span onClick={(event) => event.stopPropagation()}>
      <WfoMenuContext.Provider value={menu}>
        <EuiPopover
          button={
            <EuiButtonIcon
              iconType={() => <WfoDotsHorizontal color={theme.colors.textDisabled} />}
              onClick={() => setIsOpen(!isOpen)}
              aria-label={t('rowActions')}
            />
          }
          isOpen={isOpen}
          closePopover={menu.closeMenu}
          panelPaddingSize="none"
          anchorPosition="downLeft"
        >
          <EuiContextMenuPanel>{children}</EuiContextMenuPanel>
        </EuiPopover>
        {ownModal}
      </WfoMenuContext.Provider>
    </span>
  );
};
