// Form boxes tied to one value of the draft by its path, such as "parts.0.name"
import { useMemo } from "react";
import { useData } from "@/data/DataProvider";
import { useCategoryForm } from "@/features/categories/useCategoryForm";
import { useComponentForm } from "@/features/component-library/useComponentForm";
import { pinsOf } from "@/features/component-library/uses";
import { same } from "@/shared/lib/text";
import { Combobox } from "@/shared/ui/Combobox";
import { Icon } from "@/shared/ui/Icon";
import { useToast } from "@/shared/ui/ToastProvider";
import { useEditor } from "./EditorContext";

const at = (draft, path) => path.split(".").reduce((o, k) => o?.[k], draft);

export function Box({ path, label, rows, className = "", ...rest }) {
  const { draft, set } = useEditor(), Tag = rows ? "textarea" : "input", number = rest.type === "number";
  const input = <Tag className={`input ${className}`} data-path={path} rows={rows} value={at(draft, path) ?? ""} onChange={e => set(path, number ? +e.target.value || null : e.target.value)} {...rest} />;
  return label ? <label className="field"><span className="lab">{label}</span>{input}</label> : input;
}
export function CategoryBox({ path }) {
  const { draft, set } = useEditor(), { categories } = useData(), { addCategory } = useCategoryForm(), { attempt } = useToast();
  const options = useMemo(() => categories.map(c => ({ value: c.name })), [categories]);
  return <Combobox className="input" data-path={path} placeholder="Type or choose" noun="category" options={options} value={draft[path]} onChange={v => set(path, v)} onCreate={name => attempt(() => addCategory(name))} />;
}
export function ComponentBox({ path, options, ...rest }) {
  const { draft, set } = useEditor(), componentForm = useComponentForm(), { attempt } = useToast(), next = useNextBox();
  return <Combobox className="input" data-path={path} noun="component" options={options} value={at(draft, path)} onChange={v => set(path, v)} onCreate={name => attempt(() => componentForm(null, name))} onNext={next} {...rest} />;
}
export function PinBox({ path, component, ...rest }) {
  const { draft, set } = useEditor(), { components } = useData(), next = useNextBox();
  const options = useMemo(() => pinsOf(components, component).map(value => ({ value })), [components, component]);
  return <Combobox className="input" data-path={path} placeholder="Pin" options={options} value={at(draft, path)} onChange={v => set(path, v)} onNext={next} {...rest} />;
}
// In wiring, this project's own parts come first
export function useWiringOptions() {
  const { draft } = useEditor(), { components } = useData();
  return useMemo(() => {
    const mine = [...new Set(draft.parts.map(p => p.name.trim()).filter(Boolean))];
    return [...mine.map(value => ({ value, group: "In this project" })), ...components.filter(c => !mine.some(m => same(m, c.name))).map(c => ({ value: c.name, group: "All components" }))];
  }, [draft.parts, components]);
}

// Enter goes to the next box in the same EnterZone; after the last one it adds a row
const zones = new WeakMap();
function useNextBox() {
  return element => {
    const zone = element.closest("[data-zone]"); if (!zone) return;
    const boxes = [...zone.querySelectorAll("input")], next = boxes[boxes.indexOf(element) + 1];
    next ? next.focus() : zones.get(zone)();
  };
}
export function EnterZone({ onEnd, children, ...rest }) {
  const next = useNextBox();
  return <div {...rest} data-zone="" ref={el => { if (el) zones.set(el, onEnd); }} onKeyDown={e => { if (e.key === "Enter" && e.target.tagName === "INPUT" && !e.defaultPrevented) { e.preventDefault(); next(e.target); } }}>{children}</div>;
}
export const RemoveButton = ({ label, onClick }) => <button type="button" className="x" aria-label={label} title={label} onClick={onClick}><Icon name="close" /></button>;
