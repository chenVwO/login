import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
  useCallback,
} from "react";

interface User {
  uid: string;
  username: string;
  displayName: string;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (username: string, password: string) => Promise<void>;
  resetPassword: (account: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const saved = localStorage.getItem("demo_user");
    if (saved) {
      try {
        setUser(JSON.parse(saved));
      } catch {}
    }
    setLoading(false);
  }, []);

  const login = useCallback(async (username: string, _password: string) => {
    await new Promise((r) => setTimeout(r, 1000));
    const cleanUsername = username.trim();
    const u: User = {
      uid: "demo-" + Date.now(),
      username: cleanUsername,
      displayName: cleanUsername,
    };
    localStorage.setItem("demo_user", JSON.stringify(u));
    setUser(u);
  }, []);

  const resetPassword = useCallback(async (_account: string) => {
    await new Promise((r) => setTimeout(r, 800));
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem("demo_user");
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading, login, resetPassword, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
}
