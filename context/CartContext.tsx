// CartContext.tsx
import React, { createContext, useState, useEffect, useCallback } from "react";
import { supabase } from "../utils/supabase";

// Define a type for a single item in the cart
export interface CartItem {
  id: string; // The UUID from the Supabase 'carts' table
  name: string;
  image_url: string;
  price: number;
  quantity: number;
}

// Define the type for the entire context value
interface CartContextType {
  cart: CartItem[];
  addToCart: (item: CartItem) => void;
  removeFromCart: (itemId: string) => void;
  getCartTotal: () => number;
  fetchCartItems: () => Promise<void>;
}

// Create a default value that matches the context type
const defaultContextValue: CartContextType = {
  cart: [],
  addToCart: () => {},
  removeFromCart: () => {},
  getCartTotal: () => 0,
  fetchCartItems: async () => {},
};

// Use the context type and default value when creating the context
export const CartContext = createContext<CartContextType>(defaultContextValue);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [cart, setCart] = useState<CartItem[]>([]);

  // Create an interface to match the shape of the data returned from the Supabase join.
  interface FetchedCartItem {
    id: string;
    quantity: number;
    price: number;
    medicines: {
      name: string;
      image_url: string;
    };
  }

  // Fetch cart items from Supabase for the current user
  const fetchCartItems = useCallback(async () => {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      console.error("User not logged in.");
      return;
    }

    const { data: cartData, error } = (await supabase
      .from("carts")
      .select(
        `
          id,
          quantity,
          price,
          medicines (
            name,
            image_url
          )
        `
      )
      .eq("user_id", user.id)) as {
      data: FetchedCartItem[] | null;
      error: any;
    }; // Explicitly cast the return type here.

    if (error) {
      console.error("Error fetching cart items:", error);
    } else {
      // Map the fetched data to a usable format for the UI
      const formattedCart: CartItem[] = (cartData || []).map((item) => ({
        id: item.id,
        name: item.medicines.name,
        image_url: item.medicines.image_url,
        quantity: item.quantity,
        price: item.price,
      }));
      setCart(formattedCart);
    }
  }, []);

  const addToCart = (item: CartItem) => {
    setCart((prevCart) => {
      const existingItem = prevCart.find((cartItem) => cartItem.id === item.id);
      if (existingItem) {
        return prevCart.map((cartItem) =>
          cartItem.id === item.id
            ? {
                ...cartItem,
                quantity: cartItem.quantity + item.quantity,
                price: cartItem.price + item.price,
              }
            : cartItem
        );
      } else {
        return [...prevCart, item];
      }
    });
  };

  const removeFromCart = async (itemId: string) => {
    const { error } = await supabase.from("carts").delete().eq("id", itemId);

    if (error) {
      console.error("Error removing item from cart:", error);
    } else {
      setCart((prevCart) => prevCart.filter((item) => item.id !== itemId));
    }
  };

  const getCartTotal = () => {
    return cart.reduce((sum, item) => sum + item.price, 0);
  };

  const value = {
    cart,
    addToCart,
    removeFromCart,
    getCartTotal,
    fetchCartItems,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}
