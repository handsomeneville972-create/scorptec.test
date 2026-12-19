import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { api } from '../lib/api';
import type { CartItem, Listing, Profile, Variant } from '../lib/types';
import { lineEstimate } from '../lib/format';
import { useToast } from './ToastContext';

const CART_KEY = 'chicho.cart.v2';

export const COUPON_VALUE = 300;
export const COUPON_MIN = 2000;

interface ShopValue {
  profile: Profile | null;
  listings: Listing[];
  loading: boolean;
  error: string | null;
  cart: CartItem[];
  cartCount: number;
  cartSubtotal: number;
  coupon: number;
  couponClaimed: boolean;
  refreshListings: () => Promise<void>;
  refreshProfile: () => Promise<void>;
  reload: () => void;
  addToCart: (l: Listing, qty?: number, variant?: Variant, opts?: { silent?: boolean }) => void;
  setQty: (key: string, qty: number) => void;
  removeFromCart: (key: string) => void;
  clearCart: () => void;
  claimCoupon: () => Promise<void>;
}

const ShopContext = createContext<ShopValue | null>(null);

function readCart(): CartItem[] {
  try {
    const raw = window.localStorage.getItem(CART_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((i) => i && typeof i.key === 'string' && i.qty > 0) : [];
  } catch {
    return [];
  }
}

export function ShopProvider({ children }: { children: ReactNode }) {
  const { notify } = useToast();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [listings, setListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [cart, setCart] = useState<CartItem[]>(readCart);

  useEffect(() => {
    try {
      window.localStorage.setItem(CART_KEY, JSON.stringify(cart));
    } catch {
      /* storage unavailable — cart stays in memory */
    }
  }, [cart]);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [ls, p] = await Promise.all([api.listings(), api.profile()]);
      setListings(ls);
      setProfile(p);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not reach CHICHO. Check your connection and try again.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const refreshListings = useCallback(async () => {
    try {
      const ls = await api.listings();
      setListings(ls);
    } catch {
      notify('Could not refresh the market. Pull down or reload to try again.', 'error');
    }
  }, [notify]);

  const refreshProfile = useCallback(async () => {
    try {
      const p = await api.profile();
      setProfile(p);
    } catch {
      notify('Could not refresh your profile. Try again.', 'error');
    }
  }, [notify]);

  const addToCart = useCallback(
    (l: Listing, qty = 1, variant?: Variant, opts?: { silent?: boolean }) => {
      const v = variant ?? { name: 'As listed', adj: 0 };
      const unitPrice = Math.max(10, Math.round(l.price + v.adj));
      const key = `${l.id}|${v.name}`;
      setCart((prev) => {
        const hit = prev.find((i) => i.key === key);
        if (hit) return prev.map((i) => (i.key === key ? { ...i, qty: Math.min(999, i.qty + qty) } : i));
        return [
          ...prev,
          {
            key, listingId: l.id, title: l.title, breed: l.breed, species: l.species, image: l.image,
            variant: v.name, qty, unit: l.unit, unitPrice, avgKg: l.avgKg,
            storeName: l.store?.name ?? 'CHICHO seller', storeId: l.storeId, location: l.location, hub: l.hub,
          },
        ];
      });
      if (!opts?.silent) notify(`Added to cart — ${l.breed}`);
    },
    [notify],
  );

  const setQty = useCallback((key: string, qty: number) => {
    setCart((prev) => (qty <= 0 ? prev.filter((i) => i.key !== key) : prev.map((i) => (i.key === key ? { ...i, qty: Math.min(999, qty) } : i))));
  }, []);

  const removeFromCart = useCallback((key: string) => {
    setCart((prev) => prev.filter((i) => i.key !== key));
  }, []);

  const clearCart = useCallback(() => setCart([]), []);

  const claimCoupon = useCallback(async () => {
    if (!profile || profile.couponClaimed) return;
    try {
      const p = await api.updateProfile({ couponClaimed: true });
      setProfile(p);
      notify('KES 300 coupon claimed — it applies automatically on carts of KES 2,000+.', 'success');
    } catch (e) {
      notify(e instanceof Error ? e.message : 'Could not claim the coupon. Try again.', 'error');
    }
  }, [profile, notify]);

  const cartCount = useMemo(() => cart.reduce((a, i) => a + i.qty, 0), [cart]);
  const cartSubtotal = useMemo(() => cart.reduce((a, i) => a + lineEstimate(i), 0), [cart]);
  const couponClaimed = !!profile?.couponClaimed;
  const coupon = couponClaimed && cartSubtotal >= COUPON_MIN ? COUPON_VALUE : 0;

  const value: ShopValue = {
    profile, listings, loading, error, cart, cartCount, cartSubtotal, coupon, couponClaimed,
    refreshListings, refreshProfile, reload: load, addToCart, setQty, removeFromCart, clearCart, claimCoupon,
  };

  return <ShopContext.Provider value={value}>{children}</ShopContext.Provider>;
}

export function useShop(): ShopValue {
  const ctx = useContext(ShopContext);
  if (!ctx) throw new Error('useShop must be used inside ShopProvider');
  return ctx;
}
