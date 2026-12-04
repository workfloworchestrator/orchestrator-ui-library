import React, { FC, ReactNode, createContext, useContext, useState } from 'react';

export type WfoMenuModalHostValue = {
  openModal: (modal: ReactNode) => void;
  closeModal: () => void;
};

const WfoMenuModalHostContext = createContext<WfoMenuModalHostValue | undefined>(undefined);

export const useWfoMenuModalHost = () => useContext(WfoMenuModalHostContext);

type WfoMenuModalHostProps = {
  children: ReactNode;
};

// Shows the modals that menus inside it open. A table puts this around its rows, so a modal stays open
// when its row re-renders, moves or leaves the page. Without a host, each WfoMenu shows its own modal.
export const WfoMenuModalHost: FC<WfoMenuModalHostProps> = ({ children }) => {
  const [modal, setModal] = useState<ReactNode>();

  const modalHost: WfoMenuModalHostValue = {
    openModal: setModal,
    closeModal: () => setModal(undefined),
  };

  return (
    <WfoMenuModalHostContext.Provider value={modalHost}>
      {children}
      {modal}
    </WfoMenuModalHostContext.Provider>
  );
};
