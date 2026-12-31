import { useEffect, useState } from "react";
import { useData } from "@/data/DataProvider";
import { KINDS, loadImage, online } from "@/data/db";
import { LocalImport } from "./LocalImport";
import { now, plural, same } from "@/shared/lib/text";
import { useDialog } from "@/shared/ui/DialogProvider";
import { Icon } from "@/shared/ui/Icon";
import { useToast } from "@/shared/ui/ToastProvider";

const valid = b => b?.app === "stemnoid" && KINDS.every(k => Array.isArray(b[k]) && b[k].every(x => x && x.id));

export function BackupPage() {
  const { projects, components, categories, write } = useData(), { toast, attempt } = useToast(), ask = useDialog();
  const [used, setUsed] = useState(null), current = { projects, components, categories };
  useEffect(() => { if (!online) navigator.storage?.estimate?.().then(e => setUsed(e.usage)); }, [projects]);

  const download = () => attempt(async () => {
    // Photos kept online are put inside the file, so the backup is complete on its own
    const full = await Promise.all(projects.map(async p => ({ ...p, photo: await loadImage(p.photo), circuit: await loadImage(p.circuit), thumb: null, thumbOf: null })));
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([JSON.stringify({ app: "stemnoid", version: 1, ...current, projects: full })], { type: "application/json" }));
    a.download = `stemnoid-backup-${now().slice(0, 10)}.json`; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000); toast("Backup downloaded.");
  });
  const restore = file => attempt(async () => {
    let b; try { b = JSON.parse(await file.text()); } catch { /* reported below */ }
    if (!valid(b)) return toast("This is not a STEMNOID backup file.");
    const v = await ask({
      title: "Restore this backup?", ok: "Restore", body: <>
        <p>It has {plural(b.projects.length, "project")}. You have {plural(projects.length, "project")} now.</p>
        <label className="tick"><input type="radio" name="how" value="add" defaultChecked /> Add to what is here. A project in both is taken from the backup.</label>
        <label className="tick"><input type="radio" name="how" value="all" /> Replace everything here with the backup.</label></>
    });
    if (!v) return;
    const all = v.how === "all", isNew = (k, x) => k === "projects" || !current[k].some(y => same(y.name, String(x.name)));
    await write(Object.fromEntries(KINDS.map(k => [k, { clear: all, put: all ? b[k] : b[k].filter(x => isNew(k, x)) }])));
    toast("Backup restored.", () => write(Object.fromEntries(KINDS.map(k => [k, { clear: true, put: current[k] }]))));
  });

  return <>
    <header className="bar"><h1>Backup</h1></header>
    <p className="dim lead-in">{online ? "Your projects are kept in your Firebase account. A backup file protects you if something is deleted by mistake." : "Your projects are kept in this browser only. Clearing its site data deletes them, so download a backup after adding projects."}</p>
    {online && <LocalImport />}
    <section className="box"><h2><Icon name="download" />Download</h2><p>One file with every project, photo, category and component. You can also use it to move to another computer.</p>
      <button type="button" className="btn" onClick={download}><Icon name="download" />Download backup</button>{used !== null && <p className="dim">Using {(used / 1048576).toFixed(1)} MB in this browser.</p>}</section>
    <section className="box"><h2><Icon name="settings_backup_restore" />Restore</h2><p>Open a backup file you downloaded earlier.</p>
      <label className="add file"><Icon name="folder_open" />Choose backup file<input type="file" accept=".json,application/json" onChange={e => { const f = e.target.files[0]; e.target.value = ""; if (f) restore(f); }} /></label></section>
  </>;
}
