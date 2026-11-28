import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

interface User {
  id: string;
  fullName: string;
  email: string;
  membershipPlan: 'basic' | 'pro';
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  login: (userData: { user: User, token: string }) => void;
  logout: () => void;
  isLoading: boolean;
  updateUserMembership: (membershipPlan: 'basic' | 'pro') => void;
  updateUserProfile: (userData: Partial<User>) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Check if user data exists in localStorage
    const storedUser = localStorage.getItem('user');
    const storedToken = localStorage.getItem('token');
    
    if (storedUser && storedToken) {
      setUser(JSON.parse(storedUser));
      setToken(storedToken);
    }
    
    setIsLoading(false);
  }, []);

  const login = (userData: { user: User, token: string }) => {
    // Ensure the user has a valid membershipPlan
    const userWithMembership = {
      ...userData.user,
      // Default to 'basic' if membershipPlan is not set
      membershipPlan: userData.user.membershipPlan || 'basic'
    };
    
    setUser(userWithMembership);
    setToken(userData.token);
    
    // Store in localStorage
    localStorage.setItem('user', JSON.stringify(userWithMembership));
    localStorage.setItem('token', userData.token);
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    
    // Remove from localStorage
    localStorage.removeItem('user');
    localStorage.removeItem('token');
  };
  
  // Add a method to update the user's membership plan
  const updateUserMembership = (membershipPlan: 'basic' | 'pro') => {
    if (user) {
      // Mirror the server: a Pro membership (simulated) is valid for 30 days
      const proExpiry = new Date();
      proExpiry.setDate(proExpiry.getDate() + 30);
      const updatedUser = {
        ...user,
        membershipPlan,
        membershipExpiryDate: membershipPlan === 'pro' ? proExpiry.toISOString() : null
      };
      setUser(updatedUser);
      localStorage.setItem('user', JSON.stringify(updatedUser));
    }
  };
  
  // Add a method to update user profile information
  const updateUserProfile = (userData: Partial<User>) => {
    if (user) {
      const updatedUser = {
        ...user,
        ...userData
      };
      setUser(updatedUser);
      localStorage.setItem('user', JSON.stringify(updatedUser));
    }
  };

  const value = {
    user,
    token,
    isAuthenticated: !!user && !!token,
    login,
    logout,
    isLoading,
    updateUserMembership,
    updateUserProfile
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
