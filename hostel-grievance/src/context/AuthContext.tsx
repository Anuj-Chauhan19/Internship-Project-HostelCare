import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { AuthUser, Role } from '../types';
import { db } from '../data/mockData';

interface AuthContextType {
  user: AuthUser | null;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => void;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const ADMIN_CREDENTIALS = { email: 'admin@hostel.edu', password: 'admin123' };

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<AuthUser | null>(() => {
    const saved = sessionStorage.getItem('hostel_user');
    return saved ? JSON.parse(saved) : null;
  });

  const login = async (email: string, password: string): Promise<boolean> => {
    // Check admin
    if (email === ADMIN_CREDENTIALS.email && password === ADMIN_CREDENTIALS.password) {
      const adminUser: AuthUser = {
        id: 'admin-1',
        name: 'Dr. Rajesh Kumar',
        email: ADMIN_CREDENTIALS.email,
        role: 'admin' as Role,
      };
      setUser(adminUser);
      sessionStorage.setItem('hostel_user', JSON.stringify(adminUser));
      return true;
    }

    // Check students
    const student = db.getStudents().find(s => s.email === email && s.password === password);
    if (student) {
      const studentUser: AuthUser = {
        id: student.id,
        name: student.name,
        email: student.email,
        role: 'student' as Role,
        studentId: student.id,
      };
      setUser(studentUser);
      sessionStorage.setItem('hostel_user', JSON.stringify(studentUser));
      return true;
    }

    return false;
  };

  const logout = () => {
    setUser(null);
    sessionStorage.removeItem('hostel_user');
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, isAuthenticated: !!user }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be inside AuthProvider');
  return ctx;
};
