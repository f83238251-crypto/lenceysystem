import { useState, useEffect } from 'react';
import type { UserRole, ViewKey, ActionKey, UserProfile } from '@/firebase/permissions';
import { hasPermission, canAccessView } from '@/firebase/permissions';
import { onAuthStateChangedWithProfile } from '@/firebase/authService';

interface PermissionsState {
  user: UserProfile | null;
  role: UserRole | null;
  loading: boolean;
  error: string | null;
}

export const usePermissions = (): PermissionsState & {
  hasPermission: (view: ViewKey, action: ActionKey) => boolean;
  canAccessView: (view: ViewKey) => boolean;
} => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [role, setRole] = useState<UserRole | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChangedWithProfile((userProfile) => {
      if (userProfile) {
        setUser(userProfile);
        setRole(userProfile.role);
        setError(null);
      } else {
        setUser(null);
        setRole(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const checkPermission = (view: ViewKey, action: ActionKey): boolean => {
    if (!role) return false;
    return hasPermission(role, view, action);
  };

  const checkCanAccessView = (view: ViewKey): boolean => {
    if (!role) return false;
    return canAccessView(role, view);
  };

  return {
    user,
    role,
    loading,
    error,
    hasPermission: checkPermission,
    canAccessView: checkCanAccessView,
  };
};
