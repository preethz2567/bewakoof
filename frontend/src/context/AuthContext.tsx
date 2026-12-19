import { useQueryClient } from "@tanstack/react-query";
import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import {
  fetchMeApi,
  getAuthToken,
  loginApi,
  setAuthToken,
  signupApi,
  type UserDto,
} from "../api/auth";
import { CART_QUERY_KEY, WISHLIST_QUERY_KEY } from "../hooks/useCartWishlist";

interface AuthContextValue {
  user: UserDto | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (payload: { email: string; password: string }) => Promise<UserDto>;
  signup: (payload: {
    fullName: string;
    email: string;
    password: string;
    phone?: string;
  }) => Promise<UserDto>;
  logout: () => void;
  updateUser: (nextUser: UserDto) => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const qc = useQueryClient();
  const [token, setToken] = useState<string | null>(() => getAuthToken());
  const [user, setUser] = useState<UserDto | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(() => Boolean(getAuthToken()));

  useEffect(() => {
    const existing = getAuthToken();
    if (!existing) {
      setIsLoading(false);
      return;
    }
    fetchMeApi(existing)
      .then((u) => setUser(u))
      .catch(() => {
        setAuthToken(null);
        setToken(null);
        setUser(null);
      })
      .finally(() => setIsLoading(false));
  }, []);

  const login = async (payload: { email: string; password: string }) => {
    const res = await loginApi(payload);
    setAuthToken(res.token);
    setToken(res.token);
    setUser(res.user);
    await Promise.all([
      qc.invalidateQueries({ queryKey: CART_QUERY_KEY }),
      qc.invalidateQueries({ queryKey: WISHLIST_QUERY_KEY }),
    ]);
    return res.user;
  };

  const signup = async (payload: {
    fullName: string;
    email: string;
    password: string;
    phone?: string;
  }) => {
    const res = await signupApi(payload);
    setAuthToken(res.token);
    setToken(res.token);
    setUser(res.user);
    await Promise.all([
      qc.invalidateQueries({ queryKey: CART_QUERY_KEY }),
      qc.invalidateQueries({ queryKey: WISHLIST_QUERY_KEY }),
    ]);
    return res.user;
  };

  const logout = () => {
    setAuthToken(null);
    setToken(null);
    setUser(null);
    qc.invalidateQueries({ queryKey: CART_QUERY_KEY });
    qc.invalidateQueries({ queryKey: WISHLIST_QUERY_KEY });
  };

  const updateUser = (nextUser: UserDto) => {
    setUser(nextUser);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: Boolean(user && token),
        isLoading,
        login,
        signup,
        logout,
        updateUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
