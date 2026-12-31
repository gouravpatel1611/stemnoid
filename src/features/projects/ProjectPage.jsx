import { useEffect } from "react";
import { Link, useLocation, useParams, useSearchParams } from "react-router";
import { useData } from "@/data/DataProvider";
import { useImage } from "@/data/useImage";
import { WiringDiagram } from "@/features/wiring/WiringDiagram";
import { layoutDiagram } from "@/features/wiring/diagram";
import "@/features/wiring/wiring.css";
import { lines } from "@/shared/lib/text";
import { useTitle } from "@/shared/lib/useTitle";
import { Icon } from "@/shared/ui/Icon";
import { Message } from "@/shared/ui/Message";
import { CodeBlock } from "./CodeBlock";
import { ConnectionTable } from "./ConnectionTable";
import { ProjectArt } from "./ProjectArt";
import { projectPath } from "./paths";
import { useProgress } from "./useProgress";
import "./projects.css";

const Bullets = ({ text }) => <ul className="plain">{lines(text).map((l, i) => <li key={i}>{l}</li>)}</ul>;

export function ProjectPage() {
  const { id } = useParams(), [query] = useSearchParams(), { projects, status } = useData();
  const project = projects.find(p => p.id === id);
  if (status === "loading") return null;
  if (status !== "ready") return <Message title="The project did not load" text={status.message} />;
  if (!project || (project.status === "draft" && !query.has("preview"))) return <Message title="This project is not here" text="The link may be old. Pick a project from the full list instead." />;
  return <Project key={id} project={project} live={projects.filter(p => p.status === "published")} />;
}

function Project({ project: p, live }) {
  const [ticks, tick] = useProgress(p.id), { hash } = useLocation();
  const photo = useImage(p.photo) || p.thumb, circuit = useImage(p.circuit);
  useTitle(p.title);
  useEffect(() => { if (hash) document.getElementById(hash.slice(1))?.scrollIntoView(); }, [hash]);
  const i = live.findIndex(x => x.id === p.id), prev = live[i - 1], next = i < 0 ? null : live[i + 1];
  const check = (name, content) => <li key={name}><label><input type="checkbox" checked={!!ticks[name]} onChange={e => tick(name, e.target.checked)} /><span>{content}</span></label></li>;
  const drawn = !!p.circuit || !!layoutDiagram(p.tables);

  // Empty sections are left out. label + icon = shown in the side menu.
  const sections = [
    { id: "learn", title: "What you will learn", show: p.learn, body: () => <Bullets text={p.learn} /> },
    { id: "parts", title: "Parts", label: "Parts", icon: "inventory_2", show: p.parts.length, body: () => <><p>Tick each part as you collect it. Your ticks are saved on this device.</p><ul className="checks">{p.parts.map(x => check("part:" + x.name, <><b>{x.name}</b> × {x.qty}{x.note && <><br />{x.note}</>}</>))}</ul></> },
    { id: "wiring", title: "Wiring", label: "Wiring", icon: "cable", show: drawn || p.tables.length || p.warn, body: () => <>
      {p.circuit ? circuit && <a className="diagram-box" href={circuit} download={`${p.id}-circuit.jpg`} title="Download the circuit diagram"><img src={circuit} alt={`Circuit diagram for ${p.title}`} /></a> : <WiringDiagram tables={p.tables} />}
      {p.tables.map((t, n) => <ConnectionTable key={n} table={t} />)}{p.warn && <p className="warn"><b>Before you power it:</b> {p.warn}</p>}</> },
    { id: "notes", show: p.notes.length, body: () => p.notes.map((n, k) => <div className="topic" key={k}><h2>{n.title}</h2><p>{n.text}</p></div>) },
    { id: "code", title: "Code", label: "Code", icon: "code", show: p.code, body: () => <><CodeBlock code={p.code} />{p.explain && <Bullets text={p.explain} />}</> },
    { id: "build", title: "Build steps", label: "Build steps", icon: "build", show: p.steps.length, body: () => <ol className="checks">{p.steps.map((s, k) => check("step:" + s.title, <><b>{k + 1}. {s.title}</b>{s.text && <><br />{s.text}</>}</>))}</ol> },
    { id: "help", title: "If something goes wrong", label: "Help", icon: "help", show: p.faq.length, body: () => p.faq.map((f, k) => <details className="faq" key={k}><summary>{f.title}</summary><p>{f.text}</p></details>) }
  ].filter(s => s.show);

  return <>
    {p.status === "draft" && <div className="draft-note"><div className="wrap">Draft preview. Visitors cannot see this project until you publish it.</div></div>}
    <header className="board p-head"><div className="wrap"><div>
      <Link className="back" to="/#projects"><Icon name="arrow_back" />All projects</Link><h1>{p.title}</h1><p>{p.intro || p.short}</p>
      <dl><div><dt>Level</dt><dd>{p.level}</dd></div>{p.mins && <div><dt>Time</dt><dd>{p.mins} min</dd></div>}{p.cat && <div><dt>Category</dt><dd>{p.cat}</dd></div>}</dl>
    </div>{p.photo ? <img className="shot" src={photo} alt={`Photo of the finished ${p.title}`} /> : <ProjectArt project={p} />}</div></header>
    <div className="wrap p-body">
      <nav className="toc" aria-label="On this page">{sections.filter(s => s.label).map(s => <Link key={s.id} to={{ search: location.search, hash: s.id }} replace><Icon name={s.icon} />{s.label}</Link>)}<button type="button" onClick={() => print()}><Icon name="print" />Print notes</button></nav>
      <div className="p-main">
        {sections.map(s => <section id={s.id} key={s.id}>{s.title && <h2>{s.title}</h2>}{s.body()}</section>)}
        <nav className="pager" aria-label="More projects">{prev && <Link to={projectPath(prev.id)}><span>Previous project</span>{prev.title}</Link>}{next && <Link className="next" to={projectPath(next.id)}><span>Next project</span>{next.title}</Link>}</nav>
      </div>
    </div>
  </>;
}
