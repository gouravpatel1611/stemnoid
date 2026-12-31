import { useState } from "react";

// Remembers which parts and steps a visitor has ticked, on their own device
export function useProgress(id) {
  const key = "stemnoid:" + id;
  const [ticks, setTicks] = useState(() => { try { return JSON.parse(localStorage.getItem(key)) || {}; } catch { return {}; } });
  const tick = (name, on) => { const next = { ...ticks, [name]: on }; setTicks(next); try { localStorage.setItem(key, JSON.stringify(next)); } catch { /* ticks last until the page is closed */ } };
  return [ticks, tick];
}
