import { ReactNode, createContext, useContext } from 'react';

export type WfoMenuContextValue = {
  closeMenu: () => void;
  // Closes the menu and shows the modal until closeModal is called. The modal cannot live in the item:
  // the menu's items disappear when the menu closes. A WfoMenuModalHost (the table) or the menu shows it.
  openModal: (modal: ReactNode) => void;
  closeModal: () => void;
};

export const WfoMenuContext = createContext<WfoMenuContextValue | undefined>(undefined);

// For components that only work inside a WfoMenu, e.g. a menu item that opens a modal
export const useWfoMenu = (): WfoMenuContextValue => {
  const menu = useContext(WfoMenuContext);
  if (!menu) {
    throw new Error('useWfoMenu must be used inside a WfoMenu');
  }
  return menu;
};

// For components that render differently inside a WfoMenu, e.g. a list of actions with its own popover
export const useOptionalWfoMenu = (): WfoMenuContextValue | undefined => useContext(WfoMenuContext);
