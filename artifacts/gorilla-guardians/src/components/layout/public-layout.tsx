import React from 'react';
import { Navbar } from './navbar';
import { Footer } from './footer';
import { CartProvider } from '@/contexts/cart-context';

export function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <CartProvider>
      <div className="flex min-h-screen flex-col">
        <Navbar />
        <main className="flex-1">
          {children}
        </main>
        <Footer />
      </div>
    </CartProvider>
  );
}
