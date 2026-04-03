import React, { createContext, ReactNode, useContext, useEffect, useState } from 'react';
import { CartItem, Product } from '../types';
import { cartService } from '../services/cartService';
import { normalizeProduct } from '../services/normalizers';
import { useAuth } from './AuthContext';

interface CartContextType {
  items: CartItem[];
  itemCount: number;
  totalAmount: number;
  addItem: (product: Product, quantity?: number, color?: string, size?: string) => Promise<void>;
  removeItem: (cartItemId: string) => Promise<void>;
  updateQuantity: (cartItemId: string, quantity: number) => Promise<void>;
  clearCart: () => Promise<void>;
  isInCart: (productId: string) => boolean;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: ReactNode }) {
  const { isAuthenticated, isAdmin } = useAuth();
  const [items, setItems] = useState<CartItem[]>([]);

  const fetchCart = async () => {
    try {
      const data = await cartService.getCart();
      const rawItems = Array.isArray(data) ? data : data?.items ?? [];

      const mapped: CartItem[] = rawItems.map((item: any) => ({
        cartItemId: String(item.cartItemId),
        product: normalizeProduct({
          id: item.productId,
          name: item.productName,
          price: item.price,
          stock: item.quantity,
          categoryId: 0,
          primaryImageUrl: item.imageURL,
          imageUrls: item.imageURL ? [item.imageURL] : [],
        }),
        quantity: Number(item.quantity ?? 0),
      }));

      setItems(mapped);
    } catch {
      setItems([]);
    }
  };

  useEffect(() => {
    if (isAuthenticated && !isAdmin) {
      fetchCart();
    } else {
      setItems([]);
    }
  }, [isAuthenticated, isAdmin]);

  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const totalAmount = items.reduce((sum, item) => sum + (item.product.price || 0) * item.quantity, 0);

  const addItem = async (product: Product, quantity = 1) => {
    if (isAdmin) {
      throw new Error('Admin accounts cannot use the cart or checkout.');
    }

    try {
      await cartService.addToCart(Number(product.id), quantity);
      await fetchCart();
    } catch (error) {
      console.error('Add to cart failed:', error);
      throw error;
    }
  };

  const removeItem = async (cartItemId: string) => {
    if (isAdmin) {
      setItems([]);
      return;
    }

    try {
      await cartService.removeFromCart(Number(cartItemId));
      await fetchCart();
    } catch (error) {
      console.error('Remove from cart failed:', error);
    }
  };

  const updateQuantity = async (cartItemId: string, quantity: number) => {
    if (isAdmin) {
      setItems([]);
      return;
    }

    try {
      if (quantity <= 0) {
        await removeItem(cartItemId);
        return;
      }

      await cartService.updateCartItem(Number(cartItemId), quantity);
      await fetchCart();
    } catch (error) {
      console.error('Update quantity failed:', error);
    }
  };

  const clearCart = async () => {
    if (isAdmin) {
      setItems([]);
      return;
    }

    try {
      await cartService.clearCart();
      setItems([]);
    } catch (error) {
      console.error('Clear cart failed:', error);
    }
  };

  const isInCart = (productId: string) =>
    items.some((item) => String(item.product.id) === String(productId));

  return (
    <CartContext.Provider
      value={{
        items,
        itemCount,
        totalAmount,
        addItem,
        removeItem,
        updateQuantity,
        clearCart,
        isInCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error('useCart must be used within a CartProvider');
  return context;
}
