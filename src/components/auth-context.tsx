import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

import { fetchCart, loginUser, type User } from './database';

type AuthContextValue = {
  user: User | null;
  cartCount: number;
  signIn: (username: string, password: string) => Promise<User | null>;
  signOut: () => void;
  updateCurrentUser: (user: User) => void;
  refreshCartCount: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

// tên khóa dùng để lưu thông tin phiên đăng nhập của người dùng.
const STORAGE_KEY = 'gloris_shop_user_session';

// Hàm lấy thông tin người dùng đã lưu trước đó.
const getStoredUser = (): User | null => {
  if (typeof window !== 'undefined' && window.localStorage) {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        return JSON.parse(raw) as User;
      }
    } catch (e) {
      console.warn('Failed to read user from localStorage:', e);
    }
  }
  return null;
};

// hàm lưu và xóa thông tin người dùng
const setStoredUser = (user: User | null): void => {
  if (typeof window !== 'undefined' && window.localStorage) {
    try {
      if (user) {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
      } else {
        window.localStorage.removeItem(STORAGE_KEY);
      }
    } catch (e) {
      console.warn('Failed to save user to localStorage:', e);
    }
  }
};

// component chịu trách nhiệm quản lý trạng thái đăng nhập và giỏ hàng.
export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(() => getStoredUser());
  const [cartCount, setCartCount] = useState<number>(0);

  const refreshCartCount = useCallback(async () => {
    if (!user) {
      setCartCount(0);
      return;
    }
    try {
      const cart = await fetchCart(user.id);
      const totalQuantity = cart.reduce((sum, item) => sum + item.quantity, 0);
      setCartCount(totalQuantity);
    } catch (e) {
      console.error('Error refreshing cart count:', e);
    }
  }, [user]);
// Tự động cập nhật giỏ hàng
  useEffect(() => {
    if (!user) return;
    let active = true;
    fetchCart(user.id)
      .then((cart) => {
        if (!active) return;
        const totalQuantity = cart.reduce((sum, item) => sum + item.quantity, 0);
        setCartCount(totalQuantity);
      })
      .catch((e) => console.error('Error loading cart count:', e));

    return () => {
      active = false;
    };
  }, [user]);
// hàm đăng nhập người dùng, nếu thành công thì lưu thông tin người dùng vào state và localStorage
  const signIn = useCallback(
    async (username: string, password: string): Promise<User | null> => {
      const signedInUser = await loginUser(username, password);
      if (signedInUser) {
        setUser(signedInUser);
        setStoredUser(signedInUser);
      }
      return signedInUser;
    },
    []
  );
// hàm đăng xuất người dùng, xóa thông tin người dùng khỏi state và localStorage
  const signOut = useCallback(() => {
    setUser(null);
    setStoredUser(null);
    setCartCount(0);
  }, []);
// Hàm này dùng để cập nhật thông tin người dùng hiện tại.
  const updateCurrentUser = useCallback((updated: User) => {
    setUser(updated);
    setStoredUser(updated);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      cartCount,
      signIn,
      signOut,
      updateCurrentUser,
      refreshCartCount,
    }),
    [user, cartCount, signIn, signOut, updateCurrentUser, refreshCartCount]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider.');
  }
  return context;
}
