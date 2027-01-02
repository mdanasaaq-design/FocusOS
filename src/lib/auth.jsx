import { clearTimers } from "../application/focusTimer.js";
import { clearTaskDrafts } from "../domain/taskDraft.js";
import { createContext, useContext, useEffect, useRef, useState } from "react";
import {
  browserLocalPersistence,
  browserSessionPersistence,
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  setPersistence,
  signInWithEmailAndPassword,
  sendPasswordResetEmail,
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
  const draftOwner = useRef(null);
  const authEventVersion = useRef(0);

  useEffect(() => {
    if (import.meta.env.VITE_FOCUSOS_E2E_TESTS === "true") {
      window.__FOCUSOS_E2E_AUTH__ = {
        createAccount: async (email, password) => createUserWithEmailAndPassword(auth, email, password),
        signInAs: async (email, password) => signInWithEmailAndPassword(auth, email, password),
        expireRefreshToken: async () => {
          const currentUser = auth.currentUser;
          if (!currentUser) throw new Error("Firebase auth user is not available for the expired-session test.");
          currentUser.stsTokenManager.expirationTime = 0;
          currentUser.stsTokenManager.refreshToken = "invalid-refresh-token";
          await updateCurrentUser(auth, currentUser);
        },
      };
    }
    const unsub = onAuthStateChanged(auth, async (u) => {
      if (draftOwner.current && draftOwner.current !== u?.uid) {
        try { clearTimers(window.sessionStorage); } catch { /* Storage may be blocked. */ }
        try { clearTaskDrafts(window.localStorage, draftOwner.current); }
        catch { /* Sign-out must remain available if device storage is blocked. */ }
      }
      draftOwner.current = u?.uid ?? null;
      const eventVersion = ++authEventVersion.current;
      const isCurrentEvent = () =>
        authEventVersion.current === eventVersion &&
        (auth.currentUser?.uid || null) === (u?.uid || null);

      // Hide the previous account's protected tree before validating a new UID.
      // Same-UID token refreshes retain the current authenticated screen.
      setUser((current) => current?.uid && current.uid !== (u?.uid || null)
        ? (u ? undefined : null)
        : current);

      if (!u) {
        setUser(null);
        return;
      }

      try {
        await u.getIdToken();
        if (isCurrentEvent()) setUser(u);
      } catch (error) {
        if (!isCurrentEvent()) return;
        if (INVALID_SESSION_CODES.has(error?.code)) {
          await signOut(auth);
          if (isCurrentEvent()) setUser(null);
          return;
        }
        // Preserve a potentially valid session on transient network failures.
        if (isCurrentEvent()) setUser(u);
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

  const resetPassword = (email) => sendPasswordResetEmail(auth, email.trim());

  const logout = () => signOut(auth);

  return (
    <AuthContext.Provider value={{ user, login, createAccount, resetPassword, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
