import { useState } from "react";
import { useData } from "@/data/DataProvider";
import { same } from "@/shared/lib/text";
import { Icon } from "@/shared/ui/Icon";
import { ProjectCard } from "./ProjectCard";
import "./projects.css";

export function ProjectGallery() {
  const { projects, categories, status } = useData();
  const [query, setQuery] = useState(""), [cat, setCat] = useState("");
  const live = projects.filter(p => p.status === "published"), names = categories.map(c => c.name).filter(n => live.some(p => same(p.cat, n)));
  const chosen = names.includes(cat) ? cat : "", q = query.trim().toLowerCase();
  const found = live.filter(p => (!chosen || same(p.cat, chosen)) && [p.title, p.short, p.cat, ...p.parts.map(x => x.name)].join(" ").toLowerCase().includes(q));
  const note = status === "loading" ? "" : status !== "ready" ? `The projects could not be loaded. ${status.message}` : found.length ? "" : live.length ? "No project matches. Try another word or choose All projects." : "Projects will appear here once they are published.";

  return <section className="gallery" id="projects"><div className="wrap">
    <h2>Projects you can build yourself</h2>
    <p>Open a project to see its photo, circuit diagram, parts and full Arduino code.</p>
    <label className="findbox"><Icon name="search" /><input className="input" type="search" placeholder="Search projects" aria-label="Search projects" value={query} onChange={e => setQuery(e.target.value)} /></label>
    <div className="filter" role="group" aria-label="Filter projects by category">{["", ...names].map(n => <button type="button" key={n} aria-pressed={n === chosen} onClick={() => setCat(n)}>{n || "All projects"}</button>)}</div>
    <ul className="projects">{found.map(p => <li key={p.id}><ProjectCard project={p} /></li>)}</ul>
    <p role="status">{note}</p>
  </div></section>;
}
