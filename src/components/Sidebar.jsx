import { useEffect, useMemo, useRef, useState } from "react";
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import { Home, Calendar, Settings, LayoutGrid, Wrench, PanelLeftClose, PanelLeft, Menu, X, Search, Plus, ChevronDown, ChevronRight, LogOut, CheckSquare, Clock3, Star, Heart, Sun, Sparkles, Folder, FileText } from "lucide-react";
import { useAuth } from "../lib/auth";
import { subscribePages } from "../data/pages";
import Logo from "./Logo";
import { usePreferences } from "./PreferenceRuntime";
import { t } from "../lib/i18n";

const LS_KEY = "aos_sidebar_collapsed";
const EXPANDED_KEY = "focusos_sidebar_expanded";
const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

function readStorage(key, fallback) {
  try {
    return window.localStorage.getItem(key) ?? fallback;
  } catch {
    return fallback;
  }
}

function writeStorage(key, value) {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Navigation remains usable when browser storage is blocked or unavailable.
  }
}

function readExpandedState() {
  try {
    const value = JSON.parse(readStorage(EXPANDED_KEY, "{}"));
    return value && typeof value === "object" && !Array.isArray(value) ? value : {};
  } catch {
    return {};
  }
}

function hasActiveDescendant(pages, parentId, pathname, visited = new Set()) {
  if (visited.has(parentId)) return false;
  const nextVisited = new Set(visited).add(parentId);
  return pages.some((page) => page.navigationParentId === parentId && (
    pathname === `/page/${page.id}` || pathname.startsWith(`/page/${page.id}/`) ||
    hasActiveDescendant(pages, page.id, pathname, nextVisited)
  ));
}

function PageTree({ pages, parentId = null, level = 0, collapsed, query, expanded, setExpanded, closeMobile, matchedIds, location, ancestorIds = [] }) {
  const items = pages.filter((page) => page.navigationParentId === parentId)
    .filter((page) => !query || matchedIds.has(page.id));
  return items.map((page) => {
    if (ancestorIds.includes(page.id)) return null;
    const children = pages.some((item) => item.navigationParentId === page.id);
    const route = `/page/${page.id}`;
    const isActive = location.pathname === route || location.pathname.startsWith(`${route}/`);
    const hasActiveChild = hasActiveDescendant(pages, page.id, location.pathname);
    const isExpanded = query ? true : hasActiveChild || (expanded[page.id] === undefined ? page.config?.collapsedByDefault !== true : expanded[page.id] !== false);
    return (
      <div key={page.id}>
        <div className="flex items-center gap-1">
          {children && !collapsed ? (
            <button type="button" onClick={() => setExpanded((current) => ({ ...current, [page.id]: !isExpanded }))} className="p-1 rounded text-parchment-300/60 hover:bg-ink-800" aria-label={isExpanded ? "Collapse page" : "Expand page"} aria-expanded={isExpanded}>
              {isExpanded ? <ChevronDown size={13}/> : <ChevronRight size={13}/>}
            </button>
          ) : (level > 0 && !collapsed ? <span className="w-6" aria-hidden="true" /> : null)}
          <NavLink to={route} onClick={closeMobile} title={collapsed ? page.name : undefined} className={`flex-1 flex items-center gap-3 px-3 py-2 rounded-lg text-sm min-w-0 transition-colors ${collapsed ? "justify-center" : ""} ${isActive ? "bg-brass-500/15 text-brass-400" : hasActiveChild ? "text-brass-300" : "text-parchment-300 hover:bg-ink-800 hover:text-parchment-100"}`} style={{ marginInlineStart: collapsed ? 0 : level * 12 }} aria-current={isActive ? "page" : undefined}>
            {(() => { const iconMap = { home: Home, check: CheckSquare, clock: Clock3, star: Star, heart: Heart, sun: Sun, sparkles: Sparkles, folder: Folder, note: FileText }; const PageIcon = iconMap[page.icon] || FileText; return <PageIcon size={17} className="shrink-0" style={{ color: page.color || "#428475" }} aria-hidden="true" />; })()}
            {!collapsed && <span className="truncate">{page.name}</span>}
          </NavLink>
        </div>
        {children && isExpanded && !collapsed && <PageTree pages={pages} parentId={page.id} level={level + 1} collapsed={collapsed} query={query} expanded={expanded} setExpanded={setExpanded} closeMobile={closeMobile} matchedIds={matchedIds} location={location} ancestorIds={[...ancestorIds, page.id]}/>}
      </div>
    );
  });
}

export default function Sidebar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const { preferences } = usePreferences();
  const tr = (key) => t(preferences.language, key);
  const menuButtonRef = useRef(null);
  const drawerRef = useRef(null);
  const wasOpenRef = useRef(false);
  const [collapsed, setCollapsed] = useState(() => readStorage(LS_KEY, "0") === "1");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isMobileViewport, setIsMobileViewport] = useState(() => typeof window !== "undefined" && window.matchMedia("(max-width: 767px)").matches);
  const [pages, setPages] = useState([]);
  const [query, setQuery] = useState("");
  const [expanded, setExpanded] = useState(readExpandedState);

  useEffect(() => {
    const media = window.matchMedia("(max-width: 767px)");
    const update = () => setIsMobileViewport(media.matches);
    update();
    media.addEventListener?.("change", update);
    return () => media.removeEventListener?.("change", update);
  }, []);

  useEffect(() => {
    if (!user) return undefined;
    return subscribePages(user.uid, setPages);
  }, [user]);

  useEffect(() => writeStorage(LS_KEY, collapsed ? "1" : "0"), [collapsed]);
  useEffect(() => writeStorage(EXPANDED_KEY, JSON.stringify(expanded)), [expanded]);

  useEffect(() => {
    setMobileOpen(false);
    setQuery("");
  }, [location.pathname]);

  useEffect(() => {
    if (!isMobileViewport || !mobileOpen) return undefined;
    const drawer = drawerRef.current;
    const focusable = () => Array.from(drawer?.querySelectorAll(FOCUSABLE) || []).filter((element) => element.getClientRects().length > 0);
    focusable()[0]?.focus();

    function onKeyDown(event) {
      if (event.key === "Escape") {
        event.preventDefault();
        setMobileOpen(false);
        return;
      }
      if (event.key !== "Tab") return;
      const elements = focusable();
      if (!elements.length) {
        event.preventDefault();
        drawer?.focus();
        return;
      }
      const first = elements[0];
      const last = elements[elements.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }

    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [isMobileViewport, mobileOpen]);

  useEffect(() => {
    if (mobileOpen) {
      wasOpenRef.current = true;
      return;
    }
    if (wasOpenRef.current) {
      wasOpenRef.current = false;
      if (isMobileViewport) menuButtonRef.current?.focus();
    }
  }, [mobileOpen, isMobileViewport]);

  const fixedLinks = [
    { key: "dashboard", label: tr("dashboard"), route: "/", icon: Home, end: true },
    { key: "pages", label: tr("pages"), route: "/pages", icon: LayoutGrid },
    { key: "tools", label: "Tools", route: "/tools", icon: Wrench },
    { key: "calendar", label: tr("calendar"), route: "/calendar", icon: Calendar },
  ];

  const visiblePages = useMemo(() => {
    const active = pages.filter((page) => !page.archived && !page.trashedAt);
    const visible = active.filter((page) => page.config?.showInNavigation === true);
    const visibleIds = new Set(visible.map((page) => page.id));
    const byId = new Map(active.map((page) => [page.id, page]));
    return visible.map((page) => {
      let parentId = page.parentId || null;
      let nearestVisibleParent = null;
      const visited = new Set([page.id]);
      while (parentId) {
        if (visited.has(parentId)) {
          nearestVisibleParent = null;
          break;
        }
        visited.add(parentId);
        const parent = byId.get(parentId);
        if (!parent) {
          nearestVisibleParent = null;
          break;
        }
        if (nearestVisibleParent === null && visibleIds.has(parentId)) nearestVisibleParent = parentId;
        parentId = parent.parentId || null;
      }
      return { ...page, navigationParentId: nearestVisibleParent };
    }).sort((a, b) => (Number(a.config?.navigationOrder) || 0) - (Number(b.config?.navigationOrder) || 0) || a.name.localeCompare(b.name));
  }, [pages]);

  const matchedIds = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return new Set(visiblePages.map((page) => page.id));
    const ids = new Set();
    const byId = new Map(visiblePages.map((page) => [page.id, page]));
    visiblePages.forEach((page) => {
      if (!page.name.toLowerCase().includes(normalized)) return;
      let current = page;
      while (current) {
        ids.add(current.id);
        current = current.navigationParentId ? byId.get(current.navigationParentId) : null;
      }
    });
    return ids;
  }, [query, visiblePages]);

  function closeMobile() {
    setMobileOpen(false);
  }

  return (
    <>
      <button ref={menuButtonRef} type="button" onClick={() => setMobileOpen(true)} className="md:hidden fixed top-4 start-4 z-30 p-2 rounded-lg bg-ink-800 border border-ink-600 text-parchment-100" aria-label="Open navigation" aria-expanded={mobileOpen} aria-controls="focusos-navigation-drawer"><Menu size={18}/></button>
      {mobileOpen && isMobileViewport && <button type="button" className="md:hidden fixed inset-0 bg-black/60 z-40 cursor-default" onClick={closeMobile} aria-label="Close navigation overlay" />}
      <aside
        id="focusos-navigation-drawer"
        ref={drawerRef}
        tabIndex={-1}
        aria-label="Main navigation"
        aria-hidden={isMobileViewport && !mobileOpen ? "true" : undefined}
        aria-modal={isMobileViewport && mobileOpen ? "true" : undefined}
        role={isMobileViewport && mobileOpen ? "dialog" : "navigation"}
        inert={isMobileViewport && !mobileOpen}
        className={`${mobileOpen ? "translate-x-0" : preferences.direction === "rtl" ? "translate-x-full" : "-translate-x-full"} md:translate-x-0 fixed start-0 md:static z-50 md:z-auto ${collapsed ? "w-16" : "w-64"} shrink-0 bg-ink-900 border-e border-ink-700/60 flex flex-col h-full transition-transform duration-200 ${isMobileViewport && !mobileOpen ? "pointer-events-none" : ""}`}
      >
        <div className={`h-14 shrink-0 border-b border-ink-700/60 flex items-center ${collapsed ? "justify-center" : "justify-between px-3"}`}>
          <button type="button" onClick={() => { navigate("/"); closeMobile(); }} className="flex items-center min-w-0 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brass-500/70" aria-label="Go to Dashboard" title="Go to Dashboard"><Logo size={25}/></button>
          <button type="button" onClick={() => setCollapsed((current) => !current)} className="hidden md:flex p-1.5 rounded-md text-parchment-300 hover:bg-ink-800" aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}>{collapsed ? <PanelLeft size={17}/> : <PanelLeftClose size={17}/>}</button>
          <button type="button" onClick={closeMobile} className="md:hidden p-1.5 text-parchment-300" aria-label="Close navigation"><X size={17}/></button>
        </div>

        <div className="px-2.5 pt-3">
          <button type="button" onClick={() => { navigate("/pages"); closeMobile(); }} className={`w-full flex items-center gap-2 rounded-lg bg-brass-500 text-ink-950 font-semibold text-sm px-3 py-2.5 ${collapsed ? "justify-center" : "justify-start"}`} title={collapsed ? "New Page" : undefined}><Plus size={16}/>{!collapsed && "New Page"}</button>
        </div>

        {!collapsed && (
          <div className="px-2.5 pt-3">
            <div className="flex items-center gap-2 px-2.5 py-2 rounded-lg bg-ink-800 border border-ink-700 text-parchment-300/60">
              <Search size={15} aria-hidden="true"/><input type="search" value={query} onChange={(event) => setQuery(event.target.value)} aria-label="Search Pages" placeholder="Search Pages" className="w-full bg-transparent outline-none text-xs text-parchment-100 placeholder:text-parchment-300/40"/>
            </div>
          </div>
        )}

        <a href="#main-content" onClick={closeMobile} className="sr-only focus:not-sr-only focus:absolute focus:z-[60] focus:top-2 focus:left-2 focus:bg-brass-500 focus:text-ink-950 focus:px-3 focus:py-2 focus:rounded-lg">Skip to content</a>
        <nav aria-label="Primary" className="flex-1 min-h-0 px-2.5 py-3 overflow-y-auto space-y-1 overscroll-contain">
          {fixedLinks.map((link) => { const Icon = link.icon; return <NavLink key={link.key} to={link.route} end={link.end} onClick={closeMobile} title={collapsed ? link.label : undefined} className={({ isActive }) => `flex items-center gap-3 px-3 py-2 rounded-lg text-sm ${collapsed ? "justify-center" : ""} ${isActive ? "bg-brass-500/15 text-brass-400" : "text-parchment-300 hover:bg-ink-800 hover:text-parchment-100"}`}><Icon size={17} aria-hidden="true"/>{!collapsed && <span>{link.label}</span>}</NavLink>; })}
          <div className="pt-1 space-y-1">
            <PageTree pages={visiblePages} collapsed={collapsed} query={query} expanded={expanded} setExpanded={setExpanded} closeMobile={closeMobile} matchedIds={matchedIds} location={location}/>
            {!collapsed && visiblePages.length === 0 && !query && <p className="px-3 py-2 text-xs text-parchment-300/40">Create a Page to add it here.</p>}
            {!collapsed && query && matchedIds.size === 0 && <p className="px-3 py-2 text-xs text-parchment-300/40">No Pages found.</p>}
          </div>
        </nav>

        <div className="px-2.5 py-3 border-t border-ink-700/60 space-y-1">
          <NavLink to="/settings" onClick={closeMobile} title={collapsed ? "Settings" : undefined} className={({ isActive }) => `flex items-center gap-3 px-3 py-2 rounded-lg text-sm ${collapsed ? "justify-center" : ""} ${isActive ? "bg-brass-500/15 text-brass-400" : "text-parchment-300 hover:bg-ink-800"}`}><Settings size={17} aria-hidden="true"/>{!collapsed && tr("settings")}</NavLink>
          <button type="button" onClick={logout} title={collapsed ? "Sign out" : undefined} className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-parchment-300 hover:bg-ink-800 hover:text-clay-400 ${collapsed ? "justify-center" : ""}`}><LogOut size={17} aria-hidden="true"/>{!collapsed && "Sign out"}</button>
        </div>
      </aside>
      <nav aria-label="Mobile primary" className="md:hidden fixed bottom-0 inset-x-0 z-30 border-t border-ink-700/70 bg-ink-900/95 backdrop-blur px-2 py-2 grid grid-cols-4 gap-1">
        <NavLink to="/" end onClick={closeMobile} className={({ isActive }) => `flex flex-col items-center gap-1 rounded-lg py-1.5 text-[10px] ${isActive ? "text-brass-400 bg-brass-500/10" : "text-parchment-300/70"}`}><Home size={16}/><span>{tr("dashboard")}</span></NavLink>
        <NavLink to="/pages" onClick={closeMobile} className={({ isActive }) => `flex flex-col items-center gap-1 rounded-lg py-1.5 text-[10px] ${isActive ? "text-brass-400 bg-brass-500/10" : "text-parchment-300/70"}`}><LayoutGrid size={16}/><span>{tr("pages")}</span></NavLink>
        <NavLink to="/calendar" onClick={closeMobile} className={({ isActive }) => `flex flex-col items-center gap-1 rounded-lg py-1.5 text-[10px] ${isActive ? "text-brass-400 bg-brass-500/10" : "text-parchment-300/70"}`}><Calendar size={16}/><span>{tr("calendar")}</span></NavLink>
        <NavLink to="/settings" onClick={closeMobile} className={({ isActive }) => `flex flex-col items-center gap-1 rounded-lg py-1.5 text-[10px] ${isActive ? "text-brass-400 bg-brass-500/10" : "text-parchment-300/70"}`}><Settings size={16}/><span>{tr("settings")}</span></NavLink>
      </nav>
    </>
  );
}
