import { useData } from "@/data/DataProvider";
import { same, uid } from "@/shared/lib/text";
import { useDialog } from "@/shared/ui/DialogProvider";
import { projectsUsing } from "./uses";

// Opens the add or edit form; resolves with the component's name, or null when cancelled
export function useComponentForm() {
  const { projects, components, write } = useData(), ask = useDialog();
  return async function componentForm(c, start = "") {
    const v = await ask({
      title: c ? "Edit component" : "New component", ok: c ? "Save changes" : "Add component",
      body: <>
        <label className="field"><span className="lab">Name</span><input className="input" name="name" maxLength={60} defaultValue={c?.name || start} required /></label>
        <label className="field"><span className="lab">Pins, separated by commas</span><textarea className="input" name="pins" rows={3} placeholder="VCC, GND, OUT" defaultValue={c?.pins.join(", ")} /></label>
        <p className="dim">Leave pins empty for things like a breadboard.</p>
      </>,
      check: v => !v.name.trim() ? "Write a name." : components.some(x => x.id !== c?.id && same(x.name, v.name)) && "This component is already in your library."
    });
    if (!v) return null;
    const item = { id: c?.id || uid(), name: v.name.trim(), pins: [...new Set(v.pins.split(/[,\n]/).map(s => s.trim()).filter(Boolean))] }, ops = { components: { put: [item] } };
    if (c && c.name !== item.name) { // keep every project using it in step
      const swap = n => (same(n, c.name) ? item.name : n);
      ops.projects = { put: projectsUsing(projects, c.name).map(p => ({ ...p, parts: p.parts.map(x => ({ ...x, name: swap(x.name) })), tables: p.tables.map(t => ({ ...t, heads: t.heads.map(swap) })) })) };
    }
    await write(ops);
    return item.name;
  };
}
