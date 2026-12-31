import { createContext, useContext, useEffect, useState } from "react";

const KEY = "stemnoid-theme"; // index.html reads the same key before the first paint
const ThemeContext = createContext(null);
export const useTheme = () => useContext(ThemeContext);

const saved = () => { try { const t = localStorage.getItem(KEY); return t === "light" || t === "dark" ? t : null; } catch { return null; } };
const device = matchMedia("(prefers-color-scheme: dark)");

// Follows the device until the person picks a theme; then remembers their pick.
export function ThemeProvider({ children }) {
  const [choice, setChoice] = useState(saved), [deviceDark, setDeviceDark] = useState(device.matches);
  const theme = choice ?? (deviceDark ? "dark" : "light");

  useEffect(() => { document.documentElement.dataset.theme = theme; }, [theme]);
  useEffect(() => {
    const changed = e => setDeviceDark(e.matches), otherTab = e => { if (e.key === KEY) setChoice(saved()); };
    device.addEventListener("change", changed); addEventListener("storage", otherTab);
    return () => { device.removeEventListener("change", changed); removeEventListener("storage", otherTab); };
  }, []);

  const setTheme = next => { setChoice(next); try { localStorage.setItem(KEY, next); } catch { /* the pick still works until the tab is closed */ } };
  return <ThemeContext value={{ theme, setTheme }}>{children}</ThemeContext>;
}
