
'use client';

import { createContext, useContext, useState, useEffect, useMemo, useCallback } from 'react';
import type { CartItem, FoodItem } from '@/lib/types';

interface CartContextType {
  items: CartItem[];
  addItem: (item: FoodItem & { quantity: number; specialInstructions?: string }) => void;
  removeItem: (cartItemId: string) => void;
  updateQuantity: (cartItemId: string, quantity: number) => void;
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
      // An item is unique based on its ID and special instructions.
      const specialInstructions = itemToAdd.specialInstructions || '';
      const existingItemIndex = prevItems.findIndex(item => item.id === itemToAdd.id && (item.specialInstructions || '') === specialInstructions);

      if (existingItemIndex > -1) {
        // If it exists, just update the quantity
        const newItems = [...prevItems];
        newItems[existingItemIndex].quantity += itemToAdd.quantity;
        return newItems;
      } else {
        // If it's a new unique item (different instructions or new food item), add it with a unique cartItemId.
        const cartItemId = `${itemToAdd.id}-${specialInstructions}-${Date.now()}`;
        return [...prevItems, { ...itemToAdd, specialInstructions, cartItemId }];
      }
    });
  }, []);

  const removeItem = useCallback((cartItemId: string) => {
    setItems((prevItems) => prevItems.filter((item) => item.cartItemId !== cartItemId));
  }, []);

  const updateQuantity = useCallback((cartItemId: string, quantity: number) => {
    if (quantity <= 0) {
      removeItem(cartItemId);
    } else {
      setItems((prevItems) =>
        prevItems.map((item) =>
          item.cartItemId === cartItemId ? { ...item, quantity } : item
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
