import { useMemo } from "react";
import { useData } from "@/data/DataProvider";
import { useComponentForm } from "@/features/component-library/useComponentForm";
import { Icon } from "@/shared/ui/Icon";
import { useToast } from "@/shared/ui/ToastProvider";
import { useEditor } from "./EditorContext";
import { Box, ComponentBox, EnterZone, RemoveButton } from "./fields";

export function PartsSection() {
  const { draft, edit } = useEditor(), { components } = useData(), { attempt } = useToast(), componentForm = useComponentForm();
  const options = useMemo(() => components.map(c => ({ value: c.name })), [components]);
  const add = (name = "") => edit(d => ({ ...d, parts: [...d.parts, { name, qty: 1, note: "" }] }), name ? null : `parts.${draft.parts.length}.name`);
  return <section className="box"><h2><Icon name="inventory_2" />Parts</h2><p className="dim">Type to find a component. Press Enter to go to the next box.</p>
    <EnterZone onEnd={() => add()}>
      {draft.parts.length > 0 && <div className="part head" aria-hidden="true"><span>Component</span><span>Quantity</span><span>What it is for (optional)</span></div>}
      {draft.parts.map((_, i) => <div className="part" key={i}>
        <ComponentBox path={`parts.${i}.name`} options={options} placeholder="Type or choose" aria-label={`Part ${i + 1}`} /><Box path={`parts.${i}.qty`} type="number" min="1" aria-label={`Part ${i + 1} quantity`} /><Box path={`parts.${i}.note`} aria-label={`Part ${i + 1} purpose`} />
        <RemoveButton label={`Remove part ${i + 1}`} onClick={() => edit(d => ({ ...d, parts: d.parts.toSpliced(i, 1) }))} />
      </div>)}
    </EnterZone>
    <div className="row"><button type="button" className="add" onClick={() => add()}><Icon name="add" />Add part</button><button type="button" className="text" onClick={() => attempt(async () => { const name = await componentForm(); if (name) add(name); })}>New component</button></div>
  </section>;
}
