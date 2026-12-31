import { Icon } from "@/shared/ui/Icon";
import { useTheme } from "./ThemeProvider";
import "./theme.css";

// Website: one small button
export function ThemeToggle() {
  const { theme, setTheme } = useTheme(), dark = theme === "dark", label = dark ? "Light mode" : "Dark mode";
  return <button type="button" className="icon-btn" onClick={() => setTheme(dark ? "light" : "dark")} title={label} aria-label={label}><Icon name={dark ? "light_mode" : "dark_mode"} /></button>;
}

// Admin: both choices side by side
export function ThemeSwitch() {
  const { theme, setTheme } = useTheme();
  const choice = (value, icon, label) => <button type="button" aria-pressed={theme === value} aria-label={`${label} mode`} onClick={() => setTheme(value)}><Icon name={icon} /><span>{label}</span></button>;
  return <div className="theme-switch" role="group" aria-label="Theme">{choice("light", "light_mode", "Light")}{choice("dark", "dark_mode", "Dark")}</div>;
}
