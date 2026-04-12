import React, { createContext, useContext, useState, useCallback } from "react";

export type UserRole = "student" | "company" | "admin";

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar?: string;
}

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string, role: UserRole) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const MOCK_USERS: Record<string, User> = {
  "student@test.com": { id: "s1", name: "Alex Rivera", email: "student@test.com", role: "student" },
  "company@test.com": { id: "c1", name: "TechCorp HR", email: "company@test.com", role: "company" },
  "admin@test.com": { id: "a1", name: "Admin User", email: "admin@test.com", role: "admin" },
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);

  const login = useCallback(async (email: string, _password: string) => {
    const found = MOCK_USERS[email];
    if (found) {
      setUser(found);
    } else {
      setUser({ id: "u-new", name: email.split("@")[0], email, role: "student" });
    }
  }, []);

  const register = useCallback(async (name: string, email: string, _password: string, role: UserRole) => {
    setUser({ id: `u-${Date.now()}`, name, email, role });
  }, []);

  const logout = useCallback(() => setUser(null), []);

  return (
    <AuthContext.Provider value={{ user, isAuthenticated: !!user, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
};
