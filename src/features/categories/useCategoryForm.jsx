import { useData } from "@/data/DataProvider";
import { same, uid } from "@/shared/lib/text";
import { useDialog } from "@/shared/ui/DialogProvider";

const NameField = ({ value }) => <label className="field"><span className="lab">Name</span><input className="input" name="name" maxLength={40} defaultValue={value} required /></label>;
export const nextOrder = categories => Math.max(-1, ...categories.map(c => c.order)) + 1;

// Both open a form and resolve with the category's name, or null when cancelled
export function useCategoryForm() {
  const { projects, categories, write } = useData(), ask = useDialog();

  async function addCategory(start = "") {
    const v = await ask({ title: "New category", ok: "Add category", body: <NameField value={start} />, check: v => !v.name.trim() ? "Write a name." : categories.some(c => same(c.name, v.name)) && "This category already exists." });
    if (!v) return null;
    const c = { id: uid(), name: v.name.trim(), order: nextOrder(categories) };
    await write({ categories: { put: [c] } });
    return c.name;
  }
  async function renameCategory(c) {
    const v = await ask({ title: "Rename category", body: <NameField value={c.name} />, check: v => !v.name.trim() ? "Write a name." : categories.some(x => x.id !== c.id && same(x.name, v.name)) && "Another category has this name." });
    if (!v) return null;
    const name = v.name.trim();
    await write({ categories: { put: [{ ...c, name }] }, projects: { put: projects.filter(p => same(p.cat, c.name)).map(p => ({ ...p, cat: name })) } });
    return name;
  }
  return { addCategory, renameCategory };
}
