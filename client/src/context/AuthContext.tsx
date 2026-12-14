import React, { createContext, useContext, useEffect, useState } from 'react';
import { ChildProfile, ChildQuestionnaire, ParentUser } from '../../../shared/types';
import { apiRequest, flushOfflineAttempts, getAuthToken, setAuthToken } from '../utils/api';
import { useAccessibility } from './AccessibilityContext';

interface AuthContextValue {
  parent: ParentUser | null;
  childrenList: ChildProfile[];
  activeChild: ChildProfile | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string, pinCode?: string) => Promise<void>;
  logout: () => void;
  addChild: (q: ChildQuestionnaire) => Promise<ChildProfile>;
  selectChild: (childId: string) => void;
  refreshProfile: () => Promise<void>;
  updateActiveChildLocal: (patch: Partial<ChildProfile>) => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [parent, setParent] = useState<ParentUser | null>(null);
  const [childrenList, setChildrenList] = useState<ChildProfile[]>([]);
  const [activeChildId, setActiveChildId] = useState<string | null>(() =>
    localStorage.getItem('smart_learn_active_child')
  );
  const [loading, setLoading] = useState(true);
  const { setAllSettings } = useAccessibility();

  const activeChild = childrenList.find((c) => c.id === activeChildId) || childrenList[0] || null;

  useEffect(() => {
    if (activeChild?.accessibility) {
      setAllSettings(activeChild.accessibility);
    }
  }, [activeChild?.id]);

  const refreshProfile = async () => {
    if (!getAuthToken()) {
      setLoading(false);
      return;
    }
    try {
      const data = await apiRequest<{ parent: ParentUser; children: ChildProfile[] }>('/api/auth/me');
      setParent(data.parent);
      setChildrenList(data.children);
      if (data.children.length > 0 && !data.children.some((c) => c.id === activeChildId)) {
        setActiveChildId(data.children[0].id);
        localStorage.setItem('smart_learn_active_child', data.children[0].id);
      }
      await flushOfflineAttempts();
    } catch {
      setAuthToken(null);
      setParent(null);
      setChildrenList([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refreshProfile();
  }, []);

  const login = async (email: string, password: string) => {
    const data = await apiRequest<{ token: string; parent: ParentUser; children: ChildProfile[] }>(
      '/api/auth/login',
      { method: 'POST', body: JSON.stringify({ email, password }) }
    );
    setAuthToken(data.token);
    setParent(data.parent);
    setChildrenList(data.children);
    if (data.children[0]) {
      setActiveChildId(data.children[0].id);
      localStorage.setItem('smart_learn_active_child', data.children[0].id);
      setAllSettings(data.children[0].accessibility);
    }
  };

  const register = async (name: string, email: string, password: string, pinCode = '1234') => {
    const data = await apiRequest<{ token: string; parent: ParentUser; children: ChildProfile[] }>(
      '/api/auth/register',
      { method: 'POST', body: JSON.stringify({ name, email, password, pinCode }) }
    );
    setAuthToken(data.token);
    setParent(data.parent);
    setChildrenList(data.children);
    setActiveChildId(null);
  };

  const logout = () => {
    setAuthToken(null);
    localStorage.removeItem('smart_learn_active_child');
    setParent(null);
    setChildrenList([]);
    setActiveChildId(null);
  };

  const addChild = async (q: ChildQuestionnaire) => {
    const data = await apiRequest<{ child: ChildProfile }>('/api/auth/children', {
      method: 'POST',
      body: JSON.stringify(q),
    });
    setChildrenList((prev) => [...prev, data.child]);
    setActiveChildId(data.child.id);
    localStorage.setItem('smart_learn_active_child', data.child.id);
    setAllSettings(data.child.accessibility);
    return data.child;
  };

  const selectChild = (childId: string) => {
    setActiveChildId(childId);
    localStorage.setItem('smart_learn_active_child', childId);
    const found = childrenList.find((c) => c.id === childId);
    if (found) setAllSettings(found.accessibility);
  };

  const updateActiveChildLocal = (patch: Partial<ChildProfile>) => {
    if (!activeChild) return;
    setChildrenList((prev) => prev.map((c) => (c.id === activeChild.id ? { ...c, ...patch } : c)));
  };

  return (
    <AuthContext.Provider
      value={{
        parent,
        childrenList,
        activeChild,
        loading,
        login,
        register,
        logout,
        addChild,
        selectChild,
        refreshProfile,
        updateActiveChildLocal,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
