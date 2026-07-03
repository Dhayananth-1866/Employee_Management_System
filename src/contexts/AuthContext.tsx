import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';
import type { Employee, AuthState } from '../types';

interface AuthContextType extends AuthState {
  signIn: (email: string, password: string) => Promise<{ error: Error | null }>;
  signUp: (email: string, password: string, userData: { first_name: string; last_name: string }) => Promise<{ error: Error | null }>;
  signOut: () => Promise<void>;
  refreshEmployee: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [employee, setEmployee] = useState<Employee | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchEmployee = async (userId: string) => {
    const { data, error } = await supabase
      .from('employees')
      .select('*, department:departments(*)')
      .eq('user_id', userId)
      .maybeSingle();

    if (!error && data) {
      setEmployee(data);
    }
    return data;
  };

  const refreshEmployee = async () => {
    if (user) {
      await fetchEmployee(user.id);
    }
  };

  useEffect(() => {
    let mounted = true;

    const initializeAuth = async () => {
      const { data: { session } } = await supabase.auth.getSession();

      if (mounted) {
        setUser(session?.user ?? null);
        if (session?.user) {
          await fetchEmployee(session.user.id);
        }
        setLoading(false);
      }
    };

    initializeAuth();

    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (!mounted) return;

      setUser(session?.user ?? null);

      if (session?.user && (event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED')) {
        (async () => {
          await fetchEmployee(session.user.id);
        })();
      } else if (event === 'SIGNED_OUT') {
        setEmployee(null);
      }
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  const signIn = async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    return { error };
  };

  const signUp = async (email: string, password: string, userData: { first_name: string; last_name: string }) => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          first_name: userData.first_name,
          last_name: userData.last_name,
        },
      },
    });

    if (!error && data.user) {
      const employeeId = `EMP${Date.now().toString().slice(-5)}`;
      const { error: insertError } = await supabase.from('employees').insert({
        user_id: data.user.id,
        employee_id: employeeId,
        first_name: userData.first_name,
        last_name: userData.last_name,
        email,
        job_title: 'Employee',
        role: 'employee',
        employment_status: 'active',
      });

      if (insertError) {
        return { error: insertError };
      }
    }

    return { error };
  };

  const signOut = async () => {
    const { error } = await supabase.auth.signOut();
    if (!error) {
      setUser(null);
      setEmployee(null);
    }
  };

  const value: AuthContextType = {
    user,
    employee,
    loading,
    isAdmin: employee?.role === 'admin',
    signIn,
    signUp,
    signOut,
    refreshEmployee,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
