'use client';

import { createContext, useContext, useState, ReactNode } from 'react';

interface CartSidebarContextType {
  isOpen: boolean;
  openSidebar: () => void;
  closeSidebar: () => void;
}

const CartSidebarContext = createContext<CartSidebarContextType | null>(null);

export function CartSidebarProvider({ children }: { children: ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);

  const openSidebar = () => setIsOpen(true);
  const closeSidebar = () => setIsOpen(false);

  return (
    <CartSidebarContext.Provider value={{ isOpen, openSidebar, closeSidebar }}>
      {children}
    </CartSidebarContext.Provider>
  );
}

export function useCartSidebar() {
  const context = useContext(CartSidebarContext);
  if (!context) {
    throw new Error('useCartSidebar must be used within a CartSidebarProvider');
  }
  return context;
}
