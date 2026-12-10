import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import api from "../services/api";
import { useAuth } from "./AuthContext";
import { getErrorMessage } from "../services/api";

const CartContext = createContext(null);
const STORAGE_KEY = "cravecart-cart";

function readGuestCart() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
  } catch {
    return [];
  }
}

export function CartProvider({ children }) {
  const { user, loading: authLoading } = useAuth();
  const [items, setItems] = useState(readGuestCart);
  const [error, setError] = useState("");
  const previousUserId = useRef(null);

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      if (previousUserId.current) {
        setItems([]);
        localStorage.removeItem(STORAGE_KEY);
        previousUserId.current = null;
      } else {
        setItems(readGuestCart());
      }
      return;
    }
    previousUserId.current = user.id;
    let active = true;
    async function loadCart() {
      try {
        const { data } = await api.get("/cart");
        const guestItems = readGuestCart();
        if (guestItems.length) {
          const combined = new Map(data.items.map((item) => [item.food._id, item]));
          guestItems.forEach(({ food, quantity }) => {
            const id = food._id || food.id;
            const current = combined.get(id);
            combined.set(id, { food: current?.food || food, quantity: Math.min(99, (current?.quantity || 0) + quantity) });
          });
          const { data: saved } = await api.put("/cart", {
            items: [...combined.values()].map((item) => ({ foodId: item.food._id || item.food.id, quantity: item.quantity }))
          });
          if (active) setItems(saved.items);
          localStorage.removeItem(STORAGE_KEY);
        } else if (active) {
          setItems(data.items);
        }
        if (active) setError("");
      } catch (requestError) {
        if (active) setError(getErrorMessage(requestError));
      }
    }
    loadCart();
    return () => { active = false; };
  }, [user, authLoading]);

  const updateItems = useCallback(async (nextItems) => {
    setError("");
    if (user) {
      try {
        const { data } = await api.put("/cart", {
          items: nextItems.map((item) => ({ foodId: item.food._id || item.food.id, quantity: item.quantity }))
        });
        setItems(data.items);
        return true;
      } catch (requestError) {
        setError(getErrorMessage(requestError));
        return false;
      }
    } else {
      setItems(nextItems);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(nextItems));
      return true;
    }
  }, [user]);

  const value = useMemo(() => ({
    items,
    error,
    clearError() { setError(""); },
    count: items.reduce((sum, item) => sum + item.quantity, 0),
    subtotal: items.reduce((sum, item) => sum + item.food.price * item.quantity, 0),
    async add(food, quantity = 1) {
      const found = items.find((item) => (item.food._id || item.food.id) === (food._id || food.id));
      const next = found
        ? items.map((item) => (item.food._id || item.food.id) === (food._id || food.id)
          ? { ...item, quantity: Math.min(99, item.quantity + quantity) }
          : item)
        : [...items, { food, quantity }];
      return updateItems(next);
    },
    async setQuantity(foodId, quantity) {
      await updateItems(items.map((item) => (item.food._id || item.food.id) === foodId ? { ...item, quantity } : item));
    },
    async remove(foodId) {
      await updateItems(items.filter((item) => (item.food._id || item.food.id) !== foodId));
    },
    async clear() {
      await updateItems([]);
    },
    clearLocal() {
      setItems([]);
      localStorage.removeItem(STORAGE_KEY);
    }
  }), [items, updateItems, error]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const value = useContext(CartContext);
  if (!value) throw new Error("useCart must be used within CartProvider.");
  return value;
}
