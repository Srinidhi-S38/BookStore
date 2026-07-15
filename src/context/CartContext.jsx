import React, { createContext, useContext, useState, useEffect } from 'react';
import { getCart, addToCart, updateCartItemQuantity, removeFromCart, clearCart } from '../services/api';
import { useAuth } from './AuthContext';

const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const { user } = useAuth();
  const [cart, setCart] = useState(null);
  const [loading, setLoading] = useState(false);

  // Fetch cart whenever user logs in
  useEffect(() => {
    if (user) {
      fetchUserCart();
    } else {
      setCart(null);
    }
  }, [user]);

  const fetchUserCart = async () => {
    setLoading(true);
    try {
      const data = await getCart();
      setCart(data);
    } catch (error) {
      console.error('Error fetching cart', error);
    } finally {
      setLoading(false);
    }
  };

  const addItemToCart = async (bookId, quantity = 1) => {
    setLoading(true);
    try {
      const updatedCart = await addToCart(bookId, quantity);
      setCart(updatedCart);
      return updatedCart;
    } catch (error) {
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const updateItemQty = async (bookId, quantity) => {
    try {
      const updatedCart = await updateCartItemQuantity(bookId, quantity);
      setCart(updatedCart);
      return updatedCart;
    } catch (error) {
      throw error;
    }
  };

  const removeItem = async (bookId) => {
    setLoading(true);
    try {
      const updatedCart = await removeFromCart(bookId);
      setCart(updatedCart);
      return updatedCart;
    } catch (error) {
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const clearUserCart = async () => {
    setLoading(true);
    try {
      const response = await clearCart();
      setCart({ items: [] });
      return response;
    } catch (error) {
      throw error;
    } finally {
      setLoading(false);
    }
  };

  // Helper calculations
  const items = cart?.items || [];
  const itemsCount = items.reduce((acc, item) => acc + item.quantity, 0);
  const subtotal = items.reduce((acc, item) => acc + item.price * item.quantity, 0);
  const taxPrice = Number((subtotal * 0.08).toFixed(2));
  const shippingPrice = subtotal > 50 || itemsCount === 0 ? 0 : 5.99;
  const totalPrice = Number((subtotal + taxPrice + shippingPrice).toFixed(2));

  return (
    <CartContext.Provider
      value={{
        cart,
        loading,
        itemsCount,
        subtotal,
        taxPrice,
        shippingPrice,
        totalPrice,
        addItemToCart,
        updateItemQty,
        removeItem,
        clearUserCart,
        fetchUserCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);
