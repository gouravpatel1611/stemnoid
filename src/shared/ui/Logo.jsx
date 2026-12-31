import { Link } from "react-router";
export const Logo = ({ to, label }) => (
  <Link className="logo" to={to} aria-label={label}><img src="/assets/logo-icon.png" alt="" /><span aria-hidden="true">STEM<i>NOID</i></span></Link>
);
