import React, { lazy, Suspense, useEffect, useState } from "react";
import { BrowserRouter, Routes, Route, Navigate, useParams } from "react-router-dom";
import { AuthProvider, useAuth } from "./lib/auth";
import { subscribeProfile } from "./lib/data";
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

const PageLoading = () => <div className="min-h-screen flex items-center justify-center bg-ink-950 text-parchment-300 text-sm" role="status" aria-live="polite">Loading…</div>;

class AppErrorBoundary extends React.Component {
  constructor(props) { super(props); this.state = { error: null }; }
  static getDerivedStateFromError(error) { return { error }; }
  render() {
    if (!this.state.error) return this.props.children;
    return <div className="min-h-screen flex items-center justify-center bg-ink-950 px-4"><div className="max-w-lg w-full card p-6"><p className="text-xs uppercase tracking-wider text-clay-400">FocusOS encountered an error</p><h1 className="text-xl font-semibold mt-2">This screen could not be loaded.</h1><p className="text-sm text-parchment-300/60 mt-2">Your data was not intentionally changed. Check your settings or reload the page.</p><button type="button" onClick={() => window.location.reload()} className="mt-5 px-4 py-2 rounded-lg bg-brass-500 text-ink-950 font-semibold text-sm">Reload FocusOS</button></div></div>;
  }
}

function Gate({ children }) {
  const { user } = useAuth();
  const uid = user?.uid;
  const [profileState, setProfileState] = useState(null);

  useEffect(() => {
    if (!uid) return undefined;
    purgeExpiredTrash(uid).catch((error) => console.error("Trash cleanup failed", error));
    return subscribeProfile(uid, (profile) => setProfileState({ uid, profile }));
  }, [uid]);

  const profile = uid && profileState?.uid === uid ? profileState.profile : undefined;
  if (user === undefined) return <PageLoading />;
  if (user === null) return <Suspense fallback={<PageLoading />}><Login /></Suspense>;
  if (profile === undefined) return <PageLoading />;
  if (profile === null) return <Suspense fallback={<PageLoading />}><ProfileSetup /></Suspense>;

  return <Layout>{children}</Layout>;
}

function WorkspaceNodeRedirect() {
  const { nodeId } = useParams();
  return <Navigate to={`/pages/node/${nodeId}`} replace />;
}

function AppRoutes() {
  return (
    <PreferenceRuntime>
      <Suspense fallback={<PageLoading />}>
      <Gate>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/pages" element={<Pages />} />
        <Route path="/workspace" element={<Navigate to="/pages" replace />} />
        <Route path="/page/:pageId/:viewKey" element={<UserPage />} />
        <Route path="/page/:pageId" element={<UserPage />} />
        <Route path="/tools" element={<ToolLauncher />} />
        <Route path="/tools/:toolKey" element={<StandaloneTool />} />
        <Route path="/pages/node/:nodeId" element={<NodeDetail />} />
        <Route path="/workspace/node/:nodeId" element={<WorkspaceNodeRedirect />} />
        <Route path="/calendar" element={<Calendar />} />
        <Route path="/timetables" element={<Timetables />} />
        <Route path="/study" element={<Study />} />
        <Route path="/pomodoro" element={<Pomodoro />} />
        <Route path="/exercise" element={<Exercise />} />
        <Route path="/habits" element={<Habits />} />
        <Route path="/settings" element={<SettingsHub />} />
        <Route path="/settings/configuration" element={<Settings />} />
        <Route path="/settings/legacy" element={<Navigate to="/settings/configuration" replace />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      </Gate>
      </Suspense>
    </PreferenceRuntime>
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
