import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Link, useBlocker, useLocation, useNavigate, useParams } from "react-router";
import { useData } from "@/data/DataProvider";
import { editPath } from "@/features/project-admin/paths";
import { LEVELS } from "@/shared/lib/levels";
import { useDialog } from "@/shared/ui/DialogProvider";
import { Icon } from "@/shared/ui/Icon";
import { useToast } from "@/shared/ui/ToastProvider";
import { EditorContext } from "./EditorContext";
import { ImagePicker } from "./ImagePicker";
import { PairList } from "./PairList";
import { PartsSection } from "./PartsSection";
import { WiringSection } from "./WiringSection";
import { changed, newProject, prepare, setAt } from "./draft";
import { Box, CategoryBox } from "./fields";
import "./editor.css";

export function EditorPage() {
  const { id } = useParams(), { key } = useLocation(), { projects } = useData();
  if (!id) return <Editor key={key} isNew />;
  const project = projects.find(p => p.id === id);
  return project ? <Editor key={id} project={project} /> : <><header className="bar"><h1>This project was deleted</h1></header><Link to="/admin/projects">See all projects</Link></>;
}

// Asks before unsaved work is lost
function useLeaveGuard(dirty) {
  const ask = useDialog(), asking = useRef(false), blocker = useBlocker(useCallback(() => dirty.current, [dirty]));
  useEffect(() => {
    if (blocker.state !== "blocked" || asking.current) return;
    asking.current = true;
    ask({ title: "Leave without saving?", body: <p>The changes you made to this project will be lost.</p>, ok: "Leave", cancel: "Keep editing", danger: true })
      .then(yes => { asking.current = false; yes ? blocker.proceed() : blocker.reset(); });
  }, [blocker, ask]);
  useEffect(() => {
    const leaving = e => { if (dirty.current) e.preventDefault(); };
    addEventListener("beforeunload", leaving);
    return () => removeEventListener("beforeunload", leaving);
  }, [dirty]);
}

function Editor({ project, isNew = false }) {
  const { components, categories, write } = useData(), { toast, attempt } = useToast(), navigate = useNavigate();
  const [base, setBase] = useState(() => project || newProject()), [draft, setDraft] = useState(base);
  const [need, setNeed] = useState(""), [saving, setSaving] = useState(false);
  const dirty = useRef(false), focusNext = useRef(null), live = base.status === "published", isDirty = changed(draft, base);
  useLayoutEffect(() => { dirty.current = isDirty; });
  useLeaveGuard(dirty);
  // Boxes added by the last change exist now, so they can be focused
  useLayoutEffect(() => { if (focusNext.current) { const path = focusNext.current; focusNext.current = null; document.querySelector(`[data-path="${path}"]`)?.focus(); } });

  const editor = useMemo(() => ({
    draft, set: (path, value) => setDraft(d => setAt(d, path, value)),
    edit: (change, focusPath) => { if (focusPath) focusNext.current = focusPath; setDraft(change); }
  }), [draft]);

  async function save(status) {
    const { problem, focus, ops } = prepare(draft, status, { components, categories });
    focusNext.current = focus || null; setNeed(problem || "");
    if (problem) return;
    setSaving(true);
    await attempt(async () => {
      const id = draft.id, saved = (await write(ops))?.projects.find(p => p.id === id);
      toast(status === "draft" ? "Draft saved. Visitors cannot see it." : live ? "Saved. The website is up to date." : "Published.");
      if (isNew) { dirty.current = false; navigate(editPath(id), { replace: true, preventScrollReset: true }); }
      else if (saved) { setBase(saved); setDraft(now => (now === draft ? saved : now)); } // keep anything typed while saving
    });
    setSaving(false);
  }
  async function openSketch(e) { const file = e.target.files[0]; e.target.value = ""; if (file) editor.set("code", await file.text()); }
  const extra = (title, key, content) => <details className="extra" open={base[key].length > 0}><summary>{title}</summary>{content}</details>;

  return <EditorContext value={editor}>
    <header className="bar stick"><div><Link className="dim crumb" to="/admin/projects">Projects</Link><h1>{isNew ? "New project" : "Edit project"}</h1></div>
      <div className="row"><span className="dim state">{isDirty ? "Not saved yet" : isNew ? "" : live ? "Published" : "Draft"}</span>
        <button type="button" className="add" disabled={saving} onClick={() => save("draft")}><Icon name={live ? "unpublished" : "save"} />{live ? "Unpublish" : "Save draft"}</button>
        <button type="button" className="btn" disabled={saving} onClick={() => save("published")}><Icon name={live ? "save" : "publish"} />{live ? "Save changes" : "Publish"}</button></div></header>
    <div role="alert">{need && <p className="warn need">{need}</p>}</div>
    <form className="editor" autoComplete="off" onSubmit={e => e.preventDefault()}>
      <section className="box"><h2><Icon name="tune" />Basics</h2>
        <Box path="title" label="Project name" maxLength={120} /><Box path="short" label="What does it do?" rows={2} maxLength={400} />
        <div className="three"><label className="field"><span className="lab">Category</span><CategoryBox path="cat" /></label>
          <label className="field"><span className="lab">Level</span><select className="input" value={draft.level} onChange={e => editor.set("level", e.target.value)}>{LEVELS.map(l => <option key={l}>{l}</option>)}</select></label>
          <Box path="mins" label="Minutes to build" type="number" min="1" max="10000" /></div>
        <label className="tick"><input type="checkbox" checked={draft.pinned} onChange={e => editor.set("pinned", e.target.checked)} /> Pin to the top of the website</label></section>
      <section className="box"><h2><Icon name="image" />Images</h2><div className="two"><ImagePicker path="photo" label="Project photo" /><ImagePicker path="circuit" label="Circuit diagram" /></div><p className="dim">Without a circuit image, the website draws a diagram from your wiring tables.</p></section>
      <PartsSection />
      <WiringSection />
      <section className="box"><h2><Icon name="code" />Code</h2><Box path="code" label="Arduino code" rows={14} className="mono" spellCheck={false} placeholder="Paste your sketch here" />
        <label className="add file"><Icon name="upload_file" />Open an .ino file<input type="file" accept=".ino,.cpp,.c,.h,.txt" onChange={openSketch} /></label></section>
      <section className="box"><h2><Icon name="build" />Build steps</h2><PairList list="steps" /></section>
      <section className="box"><h2><Icon name="menu_book" />More details</h2><p className="dim">All optional.</p>
        {extra("Longer introduction", "intro", <Box path="intro" label="Shown at the top of the project page" rows={3} />)}{extra("What you will learn", "learn", <Box path="learn" label="One point per line" rows={4} />)}
        {extra("Safety warning", "warn", <Box path="warn" label="Shown next to the wiring" rows={2} />)}{extra("Code explanation", "explain", <Box path="explain" label="One point per line" rows={4} />)}
        {extra("Theory", "notes", <PairList list="notes" />)}{extra("Problems and questions", "faq", <PairList list="faq" />)}</section>
    </form>
  </EditorContext>;
}
