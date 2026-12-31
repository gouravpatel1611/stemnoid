import { Icon } from "@/shared/ui/Icon";

export function BulkBar({ ids, total, categories, onAll, actions }) {
  return <div className="bulk">
    <label className="tick"><input type="checkbox" checked={total > 0 && ids.length === total} onChange={e => onAll(e.target.checked)} /> {ids.length ? `${ids.length} selected` : `Select all ${total}`}</label>
    {ids.length > 0 && <>
      <button type="button" className="add" onClick={() => actions.publish(ids)}><Icon name="publish" />Publish</button>
      <button type="button" className="add" onClick={() => actions.unpublish(ids)}><Icon name="unpublished" />Unpublish</button>
      <select className="input" aria-label="Move selected to category" value="" onChange={e => actions.move(ids, e.target.value)}><option value="">Move to category…</option>{categories.map(c => <option key={c.id}>{c.name}</option>)}</select>
      <button type="button" className="add red" onClick={() => actions.remove(ids)}><Icon name="delete" />Delete</button>
    </>}
  </div>;
}
