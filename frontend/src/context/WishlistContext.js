import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

const WishlistContext = createContext(null);
const STORAGE_KEY = "znyk_wishlist";

export function WishlistProvider({ children }) {
  const [items, setItems] = useState(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }, [items]);

  const value = useMemo(() => {
    const has = (id) => items.some((i) => i.id === id);
    return {
      items,
      count: items.length,
      has,
      toggle: (product) =>
        setItems((cur) =>
          cur.some((i) => i.id === product.id)
            ? cur.filter((i) => i.id !== product.id)
            : [
                ...cur,
                {
                  id: product.id,
                  name: product.name,
                  slug: product.slug,
                  brand: product.brand,
                  price: Number(product.final_price ?? product.price),
                  original: Number(product.price),
                  image: product.image,
                  rating: product.rating,
                  category_name: product.category_name,
                  in_stock: product.in_stock,
                  final_price: Number(product.final_price ?? product.price),
                  discount_price: product.discount_price,
                },
              ]
        ),
      remove: (id) => setItems((cur) => cur.filter((i) => i.id !== id)),
      clear: () => setItems([]),
    };
  }, [items]);

  return (
    <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>
  );
}

export const useWishlist = () => {
  const ctx = useContext(WishlistContext);
  if (!ctx) throw new Error("useWishlist must be used within WishlistProvider");
  return ctx;
};
