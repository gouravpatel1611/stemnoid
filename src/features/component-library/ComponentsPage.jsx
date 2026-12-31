import { useState } from "react";
import { useData } from "@/data/DataProvider";
import { cut, plural } from "@/shared/lib/text";
import { Icon } from "@/shared/ui/Icon";
import { useToast } from "@/shared/ui/ToastProvider";
import { useComponentForm } from "./useComponentForm";
import { projectsUsing } from "./uses";

export function ComponentsPage() {
  const { projects, components, write } = useData(), { toast, attempt } = useToast(), componentForm = useComponentForm();
  const [query, setQuery] = useState(""), q = query.trim().toLowerCase();
  const found = components.filter(c => (c.name + " " + c.pins.join(" ")).toLowerCase().includes(q));

  const add = () => attempt(async () => { if (await componentForm()) toast("Component added."); });
  const edit = c => attempt(async () => { if (await componentForm(c)) toast("Component saved."); });
  const remove = c => attempt(async () => {
    const n = projectsUsing(projects, c.name).length;
    await write({ components: { del: [c.id] } });
    toast(`${c.name} removed from the library.${n ? ` ${plural(n, "project")} still ${n === 1 ? "lists" : "list"} it.` : ""}`, () => write({ components: { put: [c] } }));
  });

  return <>
    <header className="bar"><h1>Components</h1><button type="button" className="btn" onClick={add}><Icon name="add" />New component</button></header>
    <p className="dim lead-in">These appear in the parts and wiring dropdowns. Add the pins once and they are offered every time you wire that component.</p>
    <div className="tools"><input className="input" type="search" value={query} onChange={e => setQuery(e.target.value)} placeholder="Search components" aria-label="Search components" /></div>
    <ul className="list big">
      {found.map(c => { const n = projectsUsing(projects, c.name).length; return <li key={c.id}>
        <div><b>{c.name}</b><span className="dim">{c.pins.length ? cut(c.pins.join(", "), 90) : "No pins"}</span></div><span className="dim">{n ? `In ${plural(n, "project")}` : "Not used"}</span>
        <span className="acts"><button type="button" onClick={() => edit(c)}><Icon name="edit" />Edit</button><button type="button" onClick={() => remove(c)}><Icon name="delete" />Delete</button></span>
      </li>; })}
      {!found.length && <li className="dim">No component matches.</li>}
    </ul>
  </>;
}
