import { useState } from "react";
import { useData } from "@/data/DataProvider";
import { plural, same } from "@/shared/lib/text";
import { Icon } from "@/shared/ui/Icon";
import { useToast } from "@/shared/ui/ToastProvider";

// Moves what was made before Firebase was connected. Running it twice adds nothing twice.
export function LocalImport() {
  const { projects, components, categories, write } = useData(), { toast, attempt } = useToast(), [busy, setBusy] = useState(false);
  const copy = async () => {
    setBusy(true);
    await attempt(async () => {
      const old = await (await import("@/data/local-db")).loadAll();
      const fresh = old.projects.filter(p => !projects.some(x => x.id === p.id)), added = (list, mine) => list.filter(x => !mine.some(y => y.id === x.id || same(y.name, x.name)));
      await write({ projects: { put: fresh }, components: { put: added(old.components, components) }, categories: { put: added(old.categories, categories) } });
      toast(fresh.length ? `${plural(fresh.length, "project")} copied to Firebase.` : "Every project from this browser is already in Firebase.");
    });
    setBusy(false);
  };
  return <section className="box"><h2><Icon name="cloud_upload" />Copy projects from this browser</h2><p>Puts the projects, photos, categories and components saved in this browser into Firebase. Projects already there are not changed.</p>
    <button type="button" className="btn" disabled={busy} onClick={copy}><Icon name="cloud_upload" />{busy ? "Copying…" : "Copy to Firebase"}</button></section>;
}
