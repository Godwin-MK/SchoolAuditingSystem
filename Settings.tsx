import { createContext, useContext, useState, ReactNode } from 'react';
import { UserSession, UserRole } from './types';

interface AuthContextType {
  user: UserSession | null;
  isAuthenticated: boolean;
  login: (userData: UserSession) => void;
  logout: () => void;
  setRole: (role: UserRole) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserSession | null>(null);

  const login = (userData: UserSession) => {
    setUser(userData);
  };

  const logout = () => setUser(null);

  const setRole = (role: UserRole) => {
    if (user) setUser({ ...user, role });
  };

  return (
    <AuthContext.Provider value={{ user, isAuthenticated: !!user, login, logout, setRole }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
}
