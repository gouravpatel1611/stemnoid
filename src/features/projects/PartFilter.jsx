import { useState } from "react";
import { Combobox } from "@/shared/ui/Combobox";
import { Icon } from "@/shared/ui/Icon";
import { same } from "@/shared/lib/text";

// Visitors add the parts they have; each one becomes a button that removes it again
export function PartFilter({ options, chosen, onChange }) {
  const [text, setText] = useState("");
  const left = options.filter(o => !chosen.some(n => same(n, o.value)));
  return <div className="partfilter">
    <label className="findbox"><Icon name="memory" /><Combobox className="input" placeholder="Add a part you have" aria-label="Find projects by part" value={text} onChange={setText} options={left} onPick={name => { setText(""); onChange([...chosen, name]); }} /></label>
    {chosen.length > 0 && <div className="chosen" role="group" aria-label="Chosen parts">
      {chosen.map(n => <button type="button" key={n} aria-label={`Remove ${n}`} onClick={() => onChange(chosen.filter(x => x !== n))}>{n}<Icon name="close" /></button>)}
      {chosen.length > 1 && <button type="button" className="clear" onClick={() => onChange([])}>Clear all</button>}
    </div>}
  </div>;
}
