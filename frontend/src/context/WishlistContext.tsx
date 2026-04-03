import { useEffect, useState, createContext, useContext, ReactNode } from 'react';
import { Product } from '../types';
import { useStore } from './StoreContext';
import { useNotification } from './NotificationContext';
interface WishlistContextType {
  wishlistIds: string[];
  wishlistItems: Product[];
  addToWishlist: (productId: string) => void;
  removeFromWishlist: (productId: string) => void;
  isWishlisted: (productId: string) => boolean;
  toggleWishlist: (productId: string) => void;
}
const WishlistContext = createContext<WishlistContextType | undefined>(
  undefined
);
export function WishlistProvider({ children }: { children: ReactNode; }) {
  const { products } = useStore();
  const { addNotification } = useNotification();
  const [wishlistIds, setWishlistIds] = useState<string[]>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('irona-wishlist');
      return saved ? JSON.parse(saved) : [];
    }
    return [];
  });
  useEffect(() => {
    localStorage.setItem('irona-wishlist', JSON.stringify(wishlistIds));
  }, [wishlistIds]);
  const addToWishlist = (productId: string) => {
    if (!wishlistIds.includes(productId)) {
      setWishlistIds((prev) => [...prev, productId]);
      const product = products.find((p) => String(p.id) === productId);
      if (product) {
        addNotification(
          'Added to Wishlist',
          `${product.name} has been saved to your wishlist.`,
          'success'
        );
      }
    }
  };
  const removeFromWishlist = (productId: string) => {
    setWishlistIds((prev) => prev.filter((id) => id !== productId));
    const product = products.find((p) => String(p.id) === productId);
    if (product) {
      addNotification(
        'Removed from Wishlist',
        `${product.name} has been removed from your wishlist.`,
        'info'
      );
    }
  };
  const toggleWishlist = (productId: string) => {
    if (wishlistIds.includes(productId)) {
      removeFromWishlist(productId);
    } else {
      addToWishlist(productId);
    }
  };
  const isWishlisted = (productId: string) => wishlistIds.includes(productId);
  // Resolve full product objects
  const wishlistItems = wishlistIds.
    map((id) => products.find((p) => String(p.id) === id)).
    filter((p): p is Product => p !== undefined);
  return (
    <WishlistContext.Provider
      value={{
        wishlistIds,
        wishlistItems,
        addToWishlist,
        removeFromWishlist,
        isWishlisted,
        toggleWishlist
      }}>

      {children}
    </WishlistContext.Provider>);

}
export function useWishlist() {
  const context = useContext(WishlistContext);
  if (context === undefined) {
    throw new Error('useWishlist must be used within a WishlistProvider');
  }
  return context;
}