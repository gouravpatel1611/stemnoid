import { Link } from "react-router";
import { ProjectCover } from "@/features/projects/ProjectArt";
import { projectPath } from "@/features/projects/paths";
import { day } from "@/shared/lib/text";
import { Icon } from "@/shared/ui/Icon";
import { Menu } from "@/shared/ui/Menu";
import { editPath } from "./paths";

export function ProjectRow({ project: p, picked, onPick, showCategory, actions }) {
  const live = p.status === "published", details = [showCategory && (p.cat || "No category"), p.level].filter(Boolean).join(", ");
  return <li className="prow">
    <input type="checkbox" checked={picked} onChange={e => onPick(p.id, e.target.checked)} aria-label={`Select ${p.title}`} />
    <span className="thumb"><ProjectCover project={p} /></span>
    <div className="what"><Link to={editPath(p.id)}>{p.title || "Untitled project"}</Link><span className="dim">{details}{p.pinned && ". Pinned to top"}</span></div>
    <span className={`tag ${p.status}`}>{live ? "Published" : "Draft"}</span><span className="dim when">{day(p.updated_at)}</span>
    <div className="acts">
      <a href={projectPath(p.id) + (live ? "" : "?preview")} target="_blank" title="View" aria-label={`View ${p.title}`}><Icon name="visibility" /></a>
      <Link to={editPath(p.id)} title="Edit" aria-label={`Edit ${p.title}`}><Icon name="edit" /></Link>
      <Menu label={`More actions for ${p.title}`} items={[
        live ? { icon: "unpublished", label: "Unpublish", run: () => actions.unpublish([p.id]) } : { icon: "publish", label: "Publish", run: () => actions.publish([p.id]) },
        { icon: "push_pin", label: p.pinned ? "Unpin" : "Pin to top", run: () => actions.pin(p) },
        { icon: "content_copy", label: "Duplicate", run: () => actions.duplicate(p) },
        { icon: "delete", label: "Delete", run: () => actions.remove([p.id]) }
      ]} />
    </div>
  </li>;
}
