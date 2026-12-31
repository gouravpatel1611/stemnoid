import { Link } from "react-router";
import { Icon } from "@/shared/ui/Icon";
import { ProjectCover } from "./ProjectArt";
import { projectPath } from "./paths";

export const ProjectCard = ({ project: p }) => (
  <Link className="project" to={projectPath(p.id)}>
    <ProjectCover project={p} /><h3>{p.title}</h3><p>{p.short}</p>
    <span className="facts"><span><Icon name="category" />{p.cat}</span><span><Icon name="signal_cellular_alt" />{p.level}</span>{p.mins && <span><Icon name="schedule" />{p.mins} min</span>}</span>
  </Link>
);
