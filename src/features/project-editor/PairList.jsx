import { Icon } from "@/shared/ui/Icon";
import { useEditor } from "./EditorContext";
import { Box, RemoveButton } from "./fields";

const WORDS = { steps: ["step", "What to do", "Details (optional)"], faq: ["question", "Problem or question", "Answer"], notes: ["topic", "Heading", "Explanation"] };

// A list of heading + text: build steps, questions or theory topics
export function PairList({ list }) {
  const { draft, edit } = useEditor(), [one, first, second] = WORDS[list], numbered = list === "steps", items = draft[list];
  const up = i => edit(d => ({ ...d, [list]: d[list].with(i - 1, d[list][i]).with(i, d[list][i - 1]) }), `${list}.${i - 1}.title`);
  return <>
    {items.length > 0 && <div>{items.map((_, i) => <div className="rep" key={i}><span className="num">{numbered && i + 1}</span>
      <div><Box path={`${list}.${i}.title`} placeholder={first} aria-label={`${first}, ${i + 1}`} /><Box path={`${list}.${i}.text`} rows={2} placeholder={second} aria-label={`${second}, ${i + 1}`} /></div>
      <span className="acts">{numbered && <button type="button" disabled={!i} onClick={() => up(i)} title="Move up" aria-label={`Move step ${i + 1} up`}><Icon name="arrow_upward" /></button>}<RemoveButton label={`Remove ${one} ${i + 1}`} onClick={() => edit(d => ({ ...d, [list]: d[list].toSpliced(i, 1) }))} /></span>
    </div>)}</div>}
    <button type="button" className="add" onClick={() => edit(d => ({ ...d, [list]: [...d[list], { title: "", text: "" }] }), `${list}.${items.length}.title`)}><Icon name="add" />Add {one}</button>
  </>;
}
