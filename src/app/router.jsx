import { Navigate, createBrowserRouter, useLocation } from "react-router";
import { HomePage } from "@/features/home/HomePage";
import { ProjectPage } from "@/features/projects/ProjectPage";
import { Message } from "@/shared/ui/Message";
import { SiteLayout } from "./SiteLayout";

// Links to the old project.html?id=... pages keep working
function OldProjectLink() {
  const query = new URLSearchParams(useLocation().search), id = query.get("id") || query.get("p");
  return <Navigate replace to={id ? `/projects/${encodeURIComponent(id)}` : "/"} />;
}
const Broken = () => <Message title="Something went wrong" text="Reload this page to try again." />;
// Admin code is only downloaded when someone opens /admin
const page = (load, name) => async () => ({ Component: (await load())[name] });
const editor = page(() => import("@/features/project-editor/EditorPage"), "EditorPage");

export const router = createBrowserRouter([
  {
    element: <SiteLayout />, errorElement: <Broken />, children: [
      { path: "/", element: <HomePage /> },
      { path: "/projects/:id", element: <ProjectPage /> },
      { path: "*", element: <Message title="This page is not here" text="The link may be old. Pick a project from the full list instead." /> }
    ]
  },
  {
    path: "/admin", errorElement: <Broken />, HydrateFallback: () => null, lazy: page(() => import("./AdminLayout"), "AdminLayout"), children: [
      { index: true, lazy: page(() => import("@/features/dashboard/DashboardPage"), "DashboardPage") },
      { path: "projects", lazy: page(() => import("@/features/project-admin/ProjectListPage"), "ProjectListPage") },
      { path: "projects/new", lazy: editor },
      { path: "projects/:id", lazy: editor },
      { path: "categories", lazy: page(() => import("@/features/categories/CategoriesPage"), "CategoriesPage") },
      { path: "components", lazy: page(() => import("@/features/component-library/ComponentsPage"), "ComponentsPage") },
      { path: "backup", lazy: page(() => import("@/features/backup/BackupPage"), "BackupPage") },
      { path: "sign-out", lazy: page(() => import("@/features/auth/SignOutPage"), "SignOutPage") },
      { path: "*", element: <Navigate replace to="/admin" /> }
    ]
  },
  { path: "/project.html", element: <OldProjectLink /> },
  { path: "/admin.html", element: <Navigate replace to="/admin" /> },
  { path: "/index.html", element: <Navigate replace to="/" /> }
]);
