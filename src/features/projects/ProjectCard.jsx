import { Link } from "react-router";
import { Icon } from "@/shared/ui/Icon";
import { ProjectCover } from "./ProjectArt";
import { projectPath } from "./paths";

// needs: main parts the visitor has not chosen, shown while filtering by parts
export const ProjectCard = ({ project: p, needs }) => (
  <Link className="project" to={projectPath(p.id)}>
    <ProjectCover project={p} /><h3>{p.title}</h3><p>{p.short}</p>
    <span className="facts"><span><Icon name="category" />{p.cat}</span><span><Icon name="signal_cellular_alt" />{p.level}</span>{p.mins && <span><Icon name="schedule" />{p.mins} min</span>}</span>
    {needs && <p className="needs">{needs.length ? <><b>Also needs:</b> {needs.join(", ")}</> : <><Icon name="check_circle" />You have the main parts</>}</p>}
  </Link>
);
