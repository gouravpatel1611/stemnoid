import { useLayoutEffect } from "react";
import { Link, NavLink, Outlet, ScrollRestoration } from "react-router";
import { useData } from "@/data/DataProvider";
import { online } from "@/data/db";
import { AdminGate } from "@/features/auth/AdminGate";
import { useAuth } from "@/features/auth/AuthProvider";
import { ThemeSwitch } from "@/features/theme/ThemeToggle";
import { useTitle } from "@/shared/lib/useTitle";
import { Icon } from "@/shared/ui/Icon";
import { Logo } from "@/shared/ui/Logo";
import { SkipLink } from "@/shared/ui/SkipLink";
import { scrollKey } from "./scrollKey";
import "./admin.css";
import "./admin-theme.css";

const MENU = [["", "dashboard", "Dashboard"], ["projects", "view_list", "Projects"], ["categories", "category", "Categories"], ["components", "memory", "Components"], ["backup", "database", "Backup"]];

export function AdminLayout() {
  const { status } = useData(), { email } = useAuth();
  useTitle("Admin");
  // Gives the admin, its dialogs and its dropdowns their own calmer look (admin-theme.css)
  useLayoutEffect(() => { document.documentElement.dataset.area = "admin"; return () => { delete document.documentElement.dataset.area; }; }, []);
  return <AdminGate><div className="admin">
    <SkipLink />
    <aside className="side">
      <Logo to="/admin" label="STEMNOID admin" />
      <nav aria-label="Admin">{MENU.map(([path, icon, label]) => <NavLink key={path} to={path ? `/admin/${path}` : "/admin"} end={!path}><Icon name={icon} />{label}</NavLink>)}</nav>
      <div className="side-end"><a href="/" target="_blank"><Icon name="open_in_new" />Open website</a>{online && <Link to="/admin/sign-out"><Icon name="logout" />Sign out</Link>}</div>
    </aside>
    <div className="desk">
    <header className="topbar">
      {online ? <span className="saved"><Icon name="cloud_done" />{email}</span> : <Link className="saved" to="/admin/backup"><Icon name="database" />Saved in this browser only</Link>}
      <ThemeSwitch /><Link className="btn" to="/admin/projects/new"><Icon name="add" />New project</Link>
    </header>
    <main className="view" id="main" tabIndex={-1}>
      {status === "ready" ? <Outlet /> : status !== "loading" && <p className="warn">{status.message}</p>}
    </main>
    </div>
    <ScrollRestoration getKey={scrollKey} />
  </div></AdminGate>;
}
