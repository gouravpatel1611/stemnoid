import { Link } from "react-router";
import { useData } from "@/data/DataProvider";
import { ProjectGallery } from "@/features/projects/ProjectGallery";
import { projectPath } from "@/features/projects/paths";
import { useTitle } from "@/shared/lib/useTitle";
import { Icon } from "@/shared/ui/Icon";
import { BlinkDemo } from "./BlinkDemo";
import "./home.css";

const FIRST = "day-01-blinking-led";

export function HomePage() {
  const { projects } = useData();
  useTitle();
  return <>
    <section className="board hero"><div className="wrap">
      <div>
        <h1><span>Imagine it.</span><span>Build it with STEM.</span></h1>
        <p className="lead">Your hands-on learning space for Arduino, electronics, robotics, AI and IoT. Pick a project, understand the code, and turn your ideas into real things.</p>
        <div className="actions">
          <Link className="btn" to="/#projects"><Icon name="arrow_downward" />Explore projects</Link>
          {projects.some(p => p.id === FIRST && p.status === "published") && <Link className="btn line" to={projectPath(FIRST)}><Icon name="lightbulb" />Start with Day-01</Link>}
        </div>
      </div>
      <BlinkDemo />
    </div></section>
    <ProjectGallery />
  </>;
}
