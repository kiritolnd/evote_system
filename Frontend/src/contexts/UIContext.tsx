/* eslint-disable react-refresh/only-export-components */
import React, { createContext, useContext, useState } from 'react';

interface UIContextValue {
  loginModalOpen: boolean;
  registerModalOpen: boolean;
  openLogin: () => void;
  closeLogin: () => void;
  openRegister: () => void;
  closeRegister: () => void;
}

const UIContext = createContext<UIContextValue | undefined>(undefined);

export const UIProvider: React.FC<{ children?: React.ReactNode }> = ({ children }) => {
  const [loginModalOpen, setLoginModalOpen] = useState(false);
  const [registerModalOpen, setRegisterModalOpen] = useState(false);

  const value: UIContextValue = {
    loginModalOpen,
    registerModalOpen,
    openLogin: () => setLoginModalOpen(true),
    closeLogin: () => setLoginModalOpen(false),
    openRegister: () => setRegisterModalOpen(true),
    closeRegister: () => setRegisterModalOpen(false),
  };

  return <UIContext.Provider value={value}>{children}</UIContext.Provider>;
};

export const useUI = () => {
  const ctx = useContext(UIContext);
  if (!ctx) throw new Error('useUI must be used within UIProvider');
  return ctx;
};

export default UIContext;
