import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut as fbSignOut, User } from 'firebase/auth';
import { auth, googleProvider, testConnection } from '../services/firebase/config';
import { ensureUserProfile, listUserFavorites } from '../services/firebase/db';
import { LanguageCode, UserProfile } from '../types/wishora';

interface AuthContextValue {
  user: User | null;
  profile: UserProfile | null;
  favorites: string[];
  authReady: boolean;
  isAdmin: boolean;
  authError: string | null;
  signInWithGoogle: () => Promise<void>;
  signOut: () => Promise<void>;
  refreshFavorites: () => Promise<void>;
  clearAuthError: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

const BOOTSTRAPPED_ADMIN_EMAIL = 'hmdidarahmad@gmail.com';

export function AuthProvider({
  children,
  preferredLang,
}: {
  children: ReactNode;
  preferredLang: LanguageCode;
}) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [authReady, setAuthReady] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    void testConnection();

    const syncUser = async (fbUser: User) => {
      const fallbackProfile: UserProfile = {
        uid: fbUser.uid,
        displayName: fbUser.displayName || 'Wishora Member',
        email: fbUser.email || '',
        photoURL: fbUser.photoURL || undefined,
        preferredLang,
        plan: 'free',
      };

      const isTransientOffline = (err: unknown) => {
        const msg = (err instanceof Error ? err.message : String(err)).toLowerCase();
        return (
          msg.includes('client is offline') ||
          msg.includes('unavailable') ||
          msg.includes('network')
        );
      };

      for (let attempt = 0; attempt < 2; attempt++) {
        try {
          const p = await ensureUserProfile(
            fbUser.uid,
            fallbackProfile.displayName,
            fallbackProfile.email,
            fallbackProfile.photoURL,
            preferredLang
          );
          if (!active) return;
          setProfile(p);
          const favs = await listUserFavorites(fbUser.uid);
          if (!active) return;
          setFavorites(favs);
          return;
        } catch (err) {
          if (attempt === 0 && isTransientOffline(err)) {
            await new Promise((r) => setTimeout(r, 1600));
            if (!active) return;
            continue;
          }
          if (isTransientOffline(err)) {
            console.warn('Firestore temporarily unreachable; using session profile.');
            if (active) setProfile(fallbackProfile);
          } else {
            console.error('Profile sync failed:', err);
          }
          return;
        }
      }
    };

    const unsub = onAuthStateChanged(auth, async (fbUser) => {
      if (!active) return;
      setUser(fbUser);
      if (fbUser) {
        await syncUser(fbUser);
      } else {
        setProfile(null);
        setFavorites([]);
      }
      if (active) setAuthReady(true);
    });

    return () => {
      active = false;
      unsub();
    };
  }, []);

  const signInWithGoogle = async () => {
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to sign in right now.';
      if (!msg.includes('popup-closed-by-user')) {
        setAuthError('Sign-in could not be completed. Please allow popups and try again.');
      }
    }
  };

  const signOut = async () => {
    await fbSignOut(auth);
  };

  const refreshFavorites = async () => {
    if (!user) return;
    const favs = await listUserFavorites(user.uid);
    setFavorites(favs);
  };

  const isAdmin = Boolean(
    user?.emailVerified && user.email?.toLowerCase() === BOOTSTRAPPED_ADMIN_EMAIL
  );

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        favorites,
        authReady,
        isAdmin,
        authError,
        signInWithGoogle,
        signOut,
        refreshFavorites,
        clearAuthError: () => setAuthError(null),
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
