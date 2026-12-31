import { Link } from "react-router";
import { useData } from "@/data/DataProvider";
import { online } from "@/data/db";
import { LocalImport } from "@/features/backup/LocalImport";
import { editPath, listPath } from "@/features/project-admin/paths";
import { gaps } from "@/features/project-admin/readiness";
import { day, same } from "@/shared/lib/text";
import { Icon } from "@/shared/ui/Icon";
import "./dashboard.css";

const Stat = ({ icon, label, to, count }) => <div><dt><Icon name={icon} /><Link to={to}>{label}</Link></dt><dd>{count}</dd></div>;
const ProjectLine = ({ project: p, children }) => <li><Link to={editPath(p.id)}>{p.title || "Untitled project"}</Link><span className="dim">{children}</span></li>;

export function DashboardPage() {
  const { projects, categories, components } = useData();
  const live = projects.filter(p => p.status === "published").length;
  const todo = projects.map(p => [p, gaps(p)]).filter(x => x[1].length).slice(0, 6), recent = projects.toSorted((a, b) => b.updated_at.localeCompare(a.updated_at)).slice(0, 5);
  const counts = categories.map(c => [c, projects.filter(p => same(p.cat, c.name)).length]), most = Math.max(1, ...counts.map(c => c[1]));

  return <>
    <header className="bar"><h1>Dashboard</h1></header>
    {online && !projects.length && <LocalImport />}
    <dl className="stats">
      <Stat icon="check_circle" label="Published" to={listPath({ status: "published" })} count={live} /><Stat icon="edit" label="Drafts" to={listPath({ status: "draft" })} count={projects.length - live} />
      <Stat icon="category" label="Categories" to="/admin/categories" count={categories.length} /><Stat icon="memory" label="Components" to="/admin/components" count={components.length} />
    </dl>
    <div className="cols">
      <section className="box"><h2><Icon name="error" />Missing something</h2>{todo.length ? <ul className="list">{todo.map(([p, g]) => <ProjectLine key={p.id} project={p}>Add {g.join(", ")}</ProjectLine>)}</ul> : <p className="dim">{projects.length ? "Every project is complete." : "Nothing here yet."}</p>}</section>
      <section className="box"><h2><Icon name="history" />Recently edited</h2>{recent.length ? <ul className="list">{recent.map(p => <ProjectLine key={p.id} project={p}>{day(p.updated_at)}</ProjectLine>)}</ul> : <p className="dim">Start with <Link to="/admin/projects/new">your first project</Link>.</p>}</section>
    </div>
    <section className="box"><h2><Icon name="category" />Projects in each category</h2><ul className="bars">{counts.map(([c, n]) => <li key={c.id}><Link to={listPath({ cat: c.name })}>{c.name}</Link><span className="track"><i style={{ width: `${n / most * 100}%` }} /></span><b>{n}</b></li>)}</ul></section>
  </>;
}
