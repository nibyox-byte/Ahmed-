import React, { createContext, useContext, ReactNode } from 'react';
import { useGetCart } from '@workspace/api-client-react';

interface CartContextType {
  itemCount: number;
  isLoading: boolean;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: ReactNode }) {
  const { data: cart, isLoading } = useGetCart({
    query: {
      queryKey: ['/api/cart'],
      staleTime: 1000 * 60 * 5, // 5 minutes
    }
  });

  const itemCount = cart?.itemCount || 0;

  return (
    <CartContext.Provider value={{ itemCount, isLoading }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCartContext() {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error('useCartContext must be used within a CartProvider');
  }
  return context;
}
