import { useData } from "@/data/DataProvider";
import { WiringDiagram } from "@/features/wiring/WiringDiagram";
import { layoutDiagram } from "@/features/wiring/diagram";
import { plural } from "@/shared/lib/text";
import { Icon } from "@/shared/ui/Icon";
import { useToast } from "@/shared/ui/ToastProvider";
import { useEditor } from "./EditorContext";
import { addColumn, addEveryPin, addRow, newTable, removeColumn, removeRow, tablesForParts } from "./draft";
import { Box, ComponentBox, EnterZone, PinBox, RemoveButton, useWiringOptions } from "./fields";

export function WiringSection() {
  const { draft, edit } = useEditor(), { components } = useData(), { toast } = useToast(), options = useWiringOptions();
  const addAll = () => {
    const tables = tablesForParts(draft, components);
    if (!tables.length) return toast("Every part with pins already has a table. Add parts first if the list is empty.");
    edit(d => ({ ...d, tables: [...d.tables, ...tables] })); toast(`${plural(tables.length, "table")} added. Choose the board pin for each wire.`);
  };
  return <section className="box"><h2><Icon name="cable" />Wiring</h2><p className="dim">Make one table for each component. Choose the component in the heading, then add a row for each wire. Write “resistor” in a note to draw one on that wire.</p>
    {draft.tables.length > 0 && <div>{draft.tables.map((t, i) => <WiringTable key={i} table={t} i={i} options={options} />)}</div>}
    <div className="row"><button type="button" className="add" onClick={() => edit(d => ({ ...d, tables: [...d.tables, newTable(d)] }), `tables.${draft.tables.length}.heads.1`)}><Icon name="add" />Add wiring table</button><button type="button" className="text" onClick={addAll}>Add a table for every part with pins</button></div>
    {layoutDiagram(draft.tables) && <div className="sketch"><h3>Diagram preview</h3><WiringDiagram tables={draft.tables} /></div>}
  </section>;
}

function WiringTable({ table: t, i, options }) {
  const { edit } = useEditor(), { components } = useData(), { toast } = useToast();
  const change = (fn, focus) => edit(d => ({ ...d, tables: d.tables.with(i, fn(d.tables[i])) }), focus);
  const addOne = () => change(addRow, `tables.${i}.rows.${t.rows.length}.0`);
  const addPins = () => { const next = addEveryPin(t, components); next ? change(() => next) : toast(t.heads[1] ? "No more pins to add for this component." : "Choose the component in the heading first."); };
  return <EnterZone className="ctable" onEnd={addOne}>
    <div className="scroll"><table>
      <thead><tr>{t.heads.map((_, c) => <th key={c}><ComponentBox path={`tables.${i}.heads.${c}`} options={options} placeholder={c ? "Component" : "Board"} aria-label={`Table ${i + 1}, component ${c + 1}`} /></th>)}<th>Note (optional)</th><td /></tr></thead>
      <tbody>{t.rows.map((r, n) => <tr key={n}>
        {r.map((_, c) => <td key={c}><PinBox path={`tables.${i}.rows.${n}.${c}`} component={t.heads[c]} aria-label={`Table ${i + 1}, row ${n + 1}, pin ${c + 1}`} /></td>)}
        <td><Box path={`tables.${i}.notes.${n}`} aria-label={`Table ${i + 1}, row ${n + 1}, note`} /></td><td><RemoveButton label={`Remove row ${n + 1}`} onClick={() => change(x => removeRow(x, n))} /></td>
      </tr>)}</tbody>
    </table></div>
    <div className="row"><button type="button" className="add" onClick={addOne}><Icon name="add" />Add row</button><button type="button" className="text" onClick={addPins}>Add a row for every pin</button><button type="button" className="text" onClick={() => change(addColumn, `tables.${i}.heads.${t.heads.length}`)}>Add column</button>
      {t.heads.length > 2 && <button type="button" className="text" onClick={() => change(removeColumn)}>Remove last column</button>}<button type="button" className="text" onClick={() => edit(d => ({ ...d, tables: d.tables.toSpliced(i, 1) }))}>Remove table</button></div>
  </EnterZone>;
}
