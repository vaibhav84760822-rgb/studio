
'use client';

import { createContext, useContext, useState, useEffect, useMemo, useCallback } from 'react';
import type { CartItem, FoodItem } from '@/lib/types';

interface CartContextType {
  items: CartItem[];
  addItem: (item: FoodItem & { quantity: number; specialInstructions?: string }) => void;
  removeItem: (itemId: string, specialInstructions?: string) => void;
  updateQuantity: (itemId: string, quantity: number, specialInstructions?: string) => void;
  clearCart: () => void;
  totalPrice: number;
  itemCount: number;
  latestOrderId: string | null;
  setLatestOrderId: (id: string | null) => void;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export const CartProvider = ({ children }: { children: React.ReactNode }) => {
  const [items, setItems] = useState<CartItem[]>([]);
  const [isInitialLoad, setIsInitialLoad] = useState(true);
  const [latestOrderId, setLatestOrderId] = useState<string | null>(null);

  useEffect(() => {
    try {
      const storedItems = localStorage.getItem('cartItems');
      if (storedItems) {
        setItems(JSON.parse(storedItems));
      }
      const storedOrderId = localStorage.getItem('latestOrderId');
      if (storedOrderId) {
        setLatestOrderId(storedOrderId);
      }
    } catch (error) {
      console.error('Failed to access localStorage:', error);
    }
    setIsInitialLoad(false);
  }, []);

  useEffect(() => {
    if (!isInitialLoad) {
      try {
        localStorage.setItem('cartItems', JSON.stringify(items));
      } catch (error) {
        console.error('Failed to save to localStorage:', error);
      }
    }
  }, [items, isInitialLoad]);

   useEffect(() => {
    if (!isInitialLoad) {
      try {
        if (latestOrderId) {
          localStorage.setItem('latestOrderId', latestOrderId);
        } else {
          localStorage.removeItem('latestOrderId');
        }
      } catch (error) {
        console.error('Failed to save order ID to localStorage:', error);
      }
    }
  }, [latestOrderId, isInitialLoad]);

  const addItem = useCallback((itemToAdd: FoodItem & { quantity: number; specialInstructions?: string }) => {
    setItems((prevItems) => {
      const uniqueItemId = `${itemToAdd.id}-${itemToAdd.specialInstructions || ''}`;
      const existingItemIndex = prevItems.findIndex(item => `${item.id}-${item.specialInstructions || ''}` === uniqueItemId);

      if (existingItemIndex > -1) {
        const newItems = [...prevItems];
        newItems[existingItemIndex].quantity += itemToAdd.quantity;
        return newItems;
      }
      return [...prevItems, { ...itemToAdd, cartItemId: uniqueItemId }];
    });
  }, []);

  const removeItem = useCallback((itemId: string, specialInstructions: string = '') => {
    const uniqueItemId = `${itemId}-${specialInstructions}`;
    setItems((prevItems) => prevItems.filter((item) => `${item.id}-${item.specialInstructions || ''}` !== uniqueItemId));
  }, []);

  const updateQuantity = useCallback((itemId: string, quantity: number, specialInstructions: string = '') => {
    const uniqueItemId = `${itemId}-${specialInstructions}`;
    if (quantity <= 0) {
      removeItem(itemId, specialInstructions);
    } else {
      setItems((prevItems) =>
        prevItems.map((item) =>
          `${item.id}-${item.specialInstructions || ''}` === uniqueItemId ? { ...item, quantity } : item
        )
      );
    }
  }, [removeItem]);
  
  const clearCart = useCallback(() => {
    setItems([]);
  }, []);

  const totalPrice = useMemo(() => {
    return items.reduce((total, item) => total + item.price * item.quantity, 0);
  }, [items]);

  const itemCount = useMemo(() => {
    return items.reduce((total, item) => total + item.quantity, 0);
  }, [items]);

  const value = {
    items,
    addItem,
    removeItem,
    updateQuantity,
    clearCart,
    totalPrice,
    itemCount,
    latestOrderId,
    setLatestOrderId,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};
