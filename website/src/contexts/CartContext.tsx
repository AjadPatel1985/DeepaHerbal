import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

import { useAuth } from "./AuthContext";
import {
  addCartItem,
  clearCartItems,
  getCart,
  mergeGuestCartAfterAuth,
  removeCartItem,
  updateCartItem,
  type SyncedCart,
} from "../services/storefront/cartService";
export interface CartItem {
  id: string;
  slug: string;
  name: string;
  image: string;
  price: number;
  mrp?: number | null;
  quantity: number;
}

export interface AppliedCouponState {
  code: string;
  discountAmount: number;
  title?: string;
}

interface CartContextValue {
  items: CartItem[];
  itemCount: number;
  subtotal: number;
  /** Server-validated coupon applied to this cart (cleared when cart contents change). */
  appliedCoupon: AppliedCouponState | null;
  setAppliedCoupon: (c: AppliedCouponState | null) => void;
  isCartOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  addToCart: (item: Omit<CartItem, "quantity">, quantity?: number) => Promise<void>;
  increaseQty: (id: string) => Promise<void>;
  decreaseQty: (id: string) => Promise<void>;
  removeItem: (id: string) => Promise<void>;
  clearCart: () => Promise<void>;
  /** Re-fetch cart from API (e.g. after checkout cleared the server cart). */
  refreshCart: () => Promise<void>;
  replaceCartWithItem: (item: Omit<CartItem, "quantity">, quantity?: number) => Promise<void>;
}

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [appliedCoupon, setAppliedCoupon] = useState<AppliedCouponState | null>(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const { user, ready } = useAuth();

  const applySyncedCart = (cart: SyncedCart) => {
    setItems(cart.items);
    setAppliedCoupon(null);
  };

  /** Sync cart from API (guest via X-Cart-Session, customer via Bearer). Merge guest cart after login when flagged. */
  useEffect(() => {
    if (!ready) return;
    let cancelled = false;

    void (async () => {
      try {
        const merged = await mergeGuestCartAfterAuth();
        if (cancelled) return;
        if (merged) {
          applySyncedCart(merged);
          return;
        }
        const cart = await getCart();
        if (!cancelled) applySyncedCart(cart);
      } catch {
        if (cancelled) return;
        try {
          const cart = await getCart();
          if (!cancelled) applySyncedCart(cart);
        } catch {
          if (!cancelled) setItems([]);
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [ready, user?._id, user?.activeRoleName]);

  const addToCart: CartContextValue["addToCart"] = async (item, quantity = 1) => {
    const qty = Math.max(1, quantity);
    const cart = await addCartItem(item.id, qty);
    applySyncedCart(cart);
    setIsCartOpen(true);
  };

  const increaseQty: CartContextValue["increaseQty"] = async (id) => {
    const line = items.find((x) => x.id === id);
    if (!line) return;
    const cart = await updateCartItem(id, line.quantity + 1);
    applySyncedCart(cart);
  };

  const decreaseQty: CartContextValue["decreaseQty"] = async (id) => {
    const line = items.find((x) => x.id === id);
    if (!line) return;
    const cart = line.quantity <= 1 ? await removeCartItem(id) : await updateCartItem(id, line.quantity - 1);
    applySyncedCart(cart);
  };

  const removeItem: CartContextValue["removeItem"] = async (id) => {
    const cart = await removeCartItem(id);
    applySyncedCart(cart);
  };

  const clearCart: CartContextValue["clearCart"] = async () => {
    const cart = await clearCartItems();
    applySyncedCart(cart);
  };

  const refreshCart = useCallback(async () => {
    try {
      const cart = await getCart();
      setItems(cart.items);
      setAppliedCoupon(null);
    } catch {
      setItems([]);
      setAppliedCoupon(null);
    }
  }, []);

  const replaceCartWithItem: CartContextValue["replaceCartWithItem"] = async (item, quantity = 1) => {
    const qty = Math.max(1, quantity);
    await clearCartItems();
    const cart = await addCartItem(item.id, qty);
    applySyncedCart(cart);
  };

  const value = useMemo<CartContextValue>(() => {
    const itemCount = items.reduce((sum, x) => sum + x.quantity, 0);
    const subtotal = items.reduce((sum, x) => sum + x.price * x.quantity, 0);
    return {
      items,
      itemCount,
      subtotal,
      appliedCoupon,
      setAppliedCoupon,
      isCartOpen,
      openCart: () => setIsCartOpen(true),
      closeCart: () => setIsCartOpen(false),
      addToCart,
      increaseQty,
      decreaseQty,
      removeItem,
      clearCart,
      refreshCart,
      replaceCartWithItem,
    };
  }, [items, appliedCoupon, isCartOpen, refreshCart]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}
