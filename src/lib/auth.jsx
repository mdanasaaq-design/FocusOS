import { createContext, useContext, useEffect, useState } from "react";
import {
  browserLocalPersistence,
  browserSessionPersistence,
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  setPersistence,
  signInWithEmailAndPassword,
  signOut,
  updateCurrentUser,
} from "firebase/auth";
import { auth } from "./firebase";

const AuthContext = createContext(null);
const INVALID_SESSION_CODES = new Set([
  "auth/invalid-user-token",
  "auth/user-token-expired",
  "auth/invalid-refresh-token",
  "auth/invalid-credential",
  "auth/user-disabled",
  "auth/user-not-found",
]);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(undefined); // undefined = loading, null = signed out

  useEffect(() => {
    if (import.meta.env.VITE_FOCUSOS_E2E_TESTS === "true") {
      window.__FOCUSOS_E2E_AUTH__ = {
        auth,
        expireRefreshToken: async () => {
          const currentUser = auth.currentUser;
          if (!currentUser) throw new Error("Firebase auth user was not available for the expired-session test.");
          currentUser.stsTokenManager.expirationTime = 0;
          currentUser.stsTokenManager.refreshToken = "invalid-refresh-token";
          await updateCurrentUser(auth, currentUser);
        },
      };
    }
    const unsub = onAuthStateChanged(auth, async (u) => {
      if (!u) {
        setUser(null);
        return;
      }

      try {
        // Validate a restored session before exposing protected application data.
        await u.getIdToken();
        setUser(u);
      } catch (error) {
        if (INVALID_SESSION_CODES.has(error?.code)) {
          await signOut(auth);
          setUser(null);
          return;
        }
        // Transient network errors must not silently destroy a valid session.
        setUser(u);
      }
    });
    return unsub;
  }, []);

  async function setLoginPersistence(remember) {
    await setPersistence(auth, remember ? browserLocalPersistence : browserSessionPersistence);
  }

  async function login(email, password, remember = true) {
    await setLoginPersistence(remember);
    return signInWithEmailAndPassword(auth, email, password);
  }

  async function createAccount(email, password, remember = true) {
    await setLoginPersistence(remember);
    return createUserWithEmailAndPassword(auth, email, password);
  }

  const logout = () => signOut(auth);

  return (
    <AuthContext.Provider value={{ user, login, createAccount, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
