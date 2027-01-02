import React, { lazy, Suspense, useEffect, useState } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./lib/auth";
import { subscribeProfile } from "./lib/data";
import { getProfileAccessMessage } from "./application/profileAccess";
import { purgeExpiredTrash } from "./data/pages";
import Layout from "./components/Layout";
import PreferenceRuntime from "./components/PreferenceRuntime";

const Login = lazy(() => import("./pages/Login"));
const ProfileSetup = lazy(() => import("./pages/ProfileSetup"));
const Dashboard = lazy(() => import("./pages/Dashboard"));
const NodeDetail = lazy(() => import("./pages/NodeDetail"));
const Calendar = lazy(() => import("./pages/Calendar"));
const Pages = lazy(() => import("./pages/Pages"));
const Timetables = lazy(() => import("./pages/Timetables"));
const Study = lazy(() => import("./pages/Study"));
const Pomodoro = lazy(() => import("./pages/Pomodoro"));
const Exercise = lazy(() => import("./pages/Exercise"));
const Habits = lazy(() => import("./pages/Habits"));
const Settings = lazy(() => import("./pages/Settings"));
const SettingsHub = lazy(() => import("./pages/SettingsHub"));
const UserPage = lazy(() => import("./pages/UserPage"));
const ToolLauncher = lazy(() => import("./pages/ToolLauncher"));
const StandaloneTool = lazy(() => import("./pages/StandaloneTool"));

const PageLoading = () => <div className="min-h-screen flex items-center justify-center bg-ink-950 text-parchment-300 text-sm">Loading…</div>;

class AppErrorBoundary extends React.Component {
  constructor(props) { super(props); this.state = { error: null }; }
  static getDerivedStateFromError(error) { return { error }; }
  render() {
    if (!this.state.error) return this.props.children;
    return <div className="min-h-screen flex items-center justify-center bg-ink-950 px-4"><div className="max-w-lg w-full card p-6"><p className="text-xs uppercase tracking-wider text-clay-400">ClarityOS recovered from an error</p><h1 className="text-xl font-semibold mt-2">This screen could not be loaded.</h1><p className="text-sm text-parchment-300/60 mt-2">Your data was not intentionally changed. Check your settings or reload the page.</p><button type="button" onClick={() => window.location.reload()} className="mt-5 px-4 py-2 rounded-lg bg-brass-500 text-ink-950 font-semibold text-sm">Reload ClarityOS</button></div></div>;
  }
}

function Gate({ children }) {
  const { user, logout } = useAuth();
  const [profileState, setProfileState] = useState({ uid: null, profile: undefined, error: null });
  const [profileRetry, setProfileRetry] = useState(0);

  useEffect(() => {
    if (!user) return undefined;
    setProfileState({ uid: user.uid, profile: undefined, error: null });
    purgeExpiredTrash(user.uid).catch((error) => console.error("Trash cleanup failed", error));
    const unsubscribe = subscribeProfile(
      user.uid,
      (profile) => setProfileState({ uid: user.uid, profile, error: null }),
      (error) => setProfileState({ uid: user.uid, profile: undefined, error }),
    );
    if (import.meta.env.VITE_FOCUSOS_E2E_TESTS) {
      window.__FOCUSOS_E2E_PROFILE__ = {
        uid: user.uid,
        fail: (code = "permission-denied") =>
          setProfileState({ uid: user.uid, profile: undefined, error: { code } }),
      };
    }
    return () => {
      unsubscribe();
      if (import.meta.env.VITE_FOCUSOS_E2E_TESTS && window.__FOCUSOS_E2E_PROFILE__?.uid === user.uid) {
        delete window.__FOCUSOS_E2E_PROFILE__;
      }
    };
  }, [user, profileRetry]);

  if (user === undefined) return <PageLoading />;
  if (user === null) return <Suspense fallback={<PageLoading />}><Login /></Suspense>;
  // A profile snapshot is valid only for the UID that requested it.
  const activeProfileState = profileState.uid === user.uid ? profileState : null;
  if (!activeProfileState) return <PageLoading />;
  if (activeProfileState.error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-ink-950 px-4 py-8">
        <section className="w-full max-w-md rounded-xl border border-ink-600 bg-ink-900 p-6 space-y-4">
          <h1 className="text-lg font-semibold text-parchment-100">Profile unavailable</h1>
          <p role="alert" className="text-sm leading-relaxed text-parchment-300">
            {getProfileAccessMessage(activeProfileState.error)}
          </p>
          <div className="flex flex-wrap gap-3">
            <button type="button" className="rounded-lg bg-brass-500 px-4 py-2 text-sm font-semibold text-ink-950 hover:bg-brass-400" onClick={() => setProfileRetry((value) => value + 1)}>Try again</button>
            <button type="button" className="rounded-lg border border-ink-600 px-4 py-2 text-sm text-parchment-200 hover:bg-ink-800" onClick={() => logout()}>Sign out</button>
          </div>
        </section>
      </div>
    );
  }
  const profile = activeProfileState.profile;
  if (profile === undefined) return <PageLoading />;
  if (profile === null || profile.onboardingCompleted === false) {
    return <Suspense fallback={<PageLoading />}><ProfileSetup profile={profile} /></Suspense>;
  }

  return <Layout><PreferenceRuntime />{children}</Layout>;
}

function AppRoutes() {
  return (
    <Suspense fallback={<PageLoading />}>
      <Routes>
        <Route path="/" element={<Gate><Dashboard /></Gate>} />
        <Route path="/pages" element={<Gate><Pages /></Gate>} />
        <Route path="/workspace" element={<Navigate to="/pages" replace />} />
        <Route path="/page/:pageId/:viewKey" element={<Gate><UserPage /></Gate>} />
        <Route path="/page/:pageId" element={<Gate><UserPage /></Gate>} />
        <Route path="/tools" element={<Gate><ToolLauncher /></Gate>} />
        <Route path="/tools/:toolKey" element={<Gate><StandaloneTool /></Gate>} />
        <Route path="/pages/node/:nodeId" element={<Gate><NodeDetail /></Gate>} />
        <Route path="/workspace/node/:nodeId" element={<Navigate to="/pages/node/:nodeId" replace />} />
        <Route path="/calendar" element={<Gate><Calendar /></Gate>} />
        <Route path="/timetables" element={<Gate><Timetables /></Gate>} />
        <Route path="/study" element={<Gate><Study /></Gate>} />
        <Route path="/pomodoro" element={<Gate><Pomodoro /></Gate>} />
        <Route path="/exercise" element={<Gate><Exercise /></Gate>} />
        <Route path="/habits" element={<Gate><Habits /></Gate>} />
        <Route path="/settings" element={<Gate><SettingsHub /></Gate>} />
        <Route path="/settings/configuration" element={<Gate><Settings /></Gate>} />
        <Route path="/settings/legacy" element={<Navigate to="/settings/configuration" replace />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  );
}

export default function App() {
  return (
    <AppErrorBoundary><AuthProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </AuthProvider></AppErrorBoundary>
  );
}
