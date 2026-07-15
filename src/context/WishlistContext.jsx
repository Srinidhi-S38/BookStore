import React, { createContext, useContext, useState, useEffect } from 'react';
import { getWishlist, addToWishlist, removeFromWishlist } from '../services/api';
import { useAuth } from './AuthContext';

const WishlistContext = createContext();

export const WishlistProvider = ({ children }) => {
  const { user } = useAuth();
  const [wishlist, setWishlist] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) {
      fetchUserWishlist();
    } else {
      setWishlist(null);
    }
  }, [user]);

  const fetchUserWishlist = async () => {
    setLoading(true);
    try {
      const data = await getWishlist();
      setWishlist(data);
    } catch (error) {
      console.error('Error fetching wishlist', error);
    } finally {
      setLoading(false);
    }
  };

  const addItemToWishlist = async (bookId) => {
    try {
      const updated = await addToWishlist(bookId);
      setWishlist(updated);
      return updated;
    } catch (error) {
      throw error;
    }
  };

  const removeItemFromWishlist = async (bookId) => {
    try {
      const updated = await removeFromWishlist(bookId);
      setWishlist(updated);
      return updated;
    } catch (error) {
      throw error;
    }
  };

  const isInWishlist = (bookId) => {
    if (!wishlist || !wishlist.books) return false;
    return wishlist.books.some(book => book._id === bookId || book === bookId);
  };

  return (
    <WishlistContext.Provider
      value={{
        wishlist,
        loading,
        addItemToWishlist,
        removeItemFromWishlist,
        isInWishlist,
        fetchUserWishlist,
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
};

export const useWishlist = () => useContext(WishlistContext);
