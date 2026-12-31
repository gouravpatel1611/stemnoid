import { Link } from "react-router";
export const Message = ({ title, text }) => <div className="wrap missing"><h1>{title}</h1><p>{text}</p><Link className="btn" to="/#projects">See all projects</Link></div>;
