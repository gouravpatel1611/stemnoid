import { Link } from "react-router";
import { useData } from "@/data/DataProvider";
import { listPath } from "@/features/project-admin/paths";
import { plural, same } from "@/shared/lib/text";
import { useDialog } from "@/shared/ui/DialogProvider";
import { Icon } from "@/shared/ui/Icon";
import { useToast } from "@/shared/ui/ToastProvider";
import { useCategoryForm } from "./useCategoryForm";

export function CategoriesPage() {
  const { projects, categories, write } = useData(), { toast, attempt } = useToast(), ask = useDialog(), { addCategory, renameCategory } = useCategoryForm();
  const inside = c => projects.filter(p => same(p.cat, c.name));

  const add = () => attempt(async () => { if (await addCategory()) toast("Category added."); });
  const rename = c => attempt(async () => { if (await renameCategory(c)) toast("Category renamed in every project."); });
  const move = (i, by) => attempt(async () => {
    const list = [...categories]; [list[i], list[i + by]] = [list[i + by], list[i]];
    await write({ categories: { put: list.map((c, order) => ({ ...c, order })) } });
  });
  const remove = c => attempt(async () => {
    const moved = inside(c), others = categories.filter(x => x.id !== c.id); let to = "";
    if (moved.length) {
      if (!others.length) return toast("Add another category first, so its projects have somewhere to go.");
      const v = await ask({ title: `Delete ${c.name}?`, ok: "Move and delete", danger: true, body: <label className="field"><span className="lab">Move its {plural(moved.length, "project")} to</span><select className="input" name="to">{others.map(o => <option key={o.id}>{o.name}</option>)}</select></label> });
      if (!v) return; to = v.to;
    }
    await write({ categories: { del: [c.id] }, projects: { put: moved.map(p => ({ ...p, cat: to })) } });
    toast(`${c.name} deleted.`, () => write({ categories: { put: [c] }, projects: { put: moved } }));
  });

  return <>
    <header className="bar"><h1>Categories</h1><button type="button" className="btn" onClick={add}><Icon name="add" />New category</button></header>
    <p className="dim lead-in">Visitors see categories in this order. A category with no published project stays hidden from them.</p>
    <ul className="list big">
      {categories.map((c, i) => <li key={c.id}>
        <div><Link to={listPath({ cat: c.name })}>{c.name}</Link><span className="dim">{plural(inside(c).length, "project")}</span></div>
        <span className="acts">
          <button type="button" disabled={!i} onClick={() => move(i, -1)} title="Move up" aria-label={`Move ${c.name} up`}><Icon name="arrow_upward" /></button>
          <button type="button" disabled={i === categories.length - 1} onClick={() => move(i, 1)} title="Move down" aria-label={`Move ${c.name} down`}><Icon name="arrow_downward" /></button>
          <button type="button" onClick={() => rename(c)}><Icon name="edit" />Rename</button><button type="button" onClick={() => remove(c)}><Icon name="delete" />Delete</button>
        </span>
      </li>)}
      {!categories.length && <li className="dim">No categories yet.</li>}
    </ul>
  </>;
}
