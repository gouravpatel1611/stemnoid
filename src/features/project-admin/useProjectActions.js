import { useData } from "@/data/DataProvider";
import { now, plural, uid } from "@/shared/lib/text";
import { useToast } from "@/shared/ui/ToastProvider";
import { missing } from "./readiness";

// Quick actions on one or many projects. Each one can be undone.
export function useProjectActions() {
  const { projects, write } = useData(), { toast, attempt } = useToast();
  const chosen = ids => projects.filter(p => ids.includes(p.id));

  const change = (ids, values, text) => attempt(async () => {
    const before = chosen(ids);
    await write({ projects: { put: before.map(p => ({ ...p, ...values, updated_at: now() })) } });
    toast(text, () => write({ projects: { put: before } }));
  });
  const publish = ids => {
    const ready = chosen(ids).filter(p => !missing(p).length).map(p => p.id), left = ids.length - ready.length;
    if (!ready.length) return toast(left === 1 ? "This draft is not complete yet. Open it to see what is missing." : "These drafts are not complete yet. Open them to see what is missing.");
    return change(ready, { status: "published" }, `${plural(ready.length, "project")} published.${left ? ` ${left} skipped because they are not complete.` : ""}`);
  };
  const unpublish = ids => change(ids, { status: "draft" }, ids.length === 1 ? "Unpublished. Visitors cannot see it now." : `${plural(ids.length, "project")} unpublished.`);
  const pin = p => change([p.id], { pinned: !p.pinned }, p.pinned ? "Unpinned." : "Pinned to the top of the website.");
  const move = (ids, cat) => change(ids, { cat }, `${plural(ids.length, "project")} moved to ${cat}.`);
  const duplicate = p => attempt(async () => {
    const copy = { ...p, id: uid(), title: p.title + " (copy)", status: "draft", pinned: false, created_at: now(), updated_at: now() };
    await write({ projects: { put: [copy] } });
    toast("Duplicated as a draft.", () => write({ projects: { del: [copy.id] } }));
  });
  const remove = ids => attempt(async () => {
    const gone = chosen(ids);
    await write({ projects: { del: ids } });
    toast(gone.length === 1 ? `“${gone[0].title}” deleted.` : `${gone.length} projects deleted.`, () => write({ projects: { put: gone } }));
  });
  return { publish, unpublish, pin, move, duplicate, remove };
}
