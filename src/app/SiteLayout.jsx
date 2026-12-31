import { Link, Outlet, ScrollRestoration } from "react-router";
import { ThemeToggle } from "@/features/theme/ThemeToggle";
import { Logo } from "@/shared/ui/Logo";
import { SkipLink } from "@/shared/ui/SkipLink";
import { scrollKey } from "./scrollKey";
import "./site.css";

const SOCIAL = [["Instagram", "https://www.instagram.com/stemnoid/"], ["LinkedIn", "https://www.linkedin.com/company/stemnoid/"], ["YouTube", "https://www.youtube.com/@stemnoid"]];

export const SiteLayout = () => <>
  <SkipLink />
  <header className="top"><div className="wrap">
    <Logo to="/" label="STEMNOID home" />
    <nav aria-label="Main"><Link to="/#projects">Projects</Link><Link to="/admin">Admin</Link><ThemeToggle /></nav>
  </div></header>
  <main id="main" tabIndex={-1} style={{ outline: 0 }}><Outlet /></main>
  <footer className="board end"><div className="wrap">
    <h2>Don't just learn technology. Build something with it.</h2>
    <div className="actions"><Link className="btn" to="/#projects">Explore projects</Link><a className="btn line" href="https://www.youtube.com/@stemnoid" target="_blank" rel="noopener">Subscribe on YouTube</a></div>
    <div className="foot"><p>© 2026 STEMNOID</p><ul>{SOCIAL.map(([name, url]) => <li key={name}><a href={url} target="_blank" rel="noopener">{name}</a></li>)}</ul></div>
  </div></footer>
  <ScrollRestoration getKey={scrollKey} />
</>;
