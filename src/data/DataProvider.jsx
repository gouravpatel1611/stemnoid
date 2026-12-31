import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { useAuth } from "@/features/auth/AuthProvider";
import * as db from "./db";

const EMPTY = { projects: [], components: [], categories: [] };
const DataContext = createContext(null);
export const useData = () => useContext(DataContext);

export function DataProvider({ children }) {
  const { state } = useAuth(), admin = state === "admin", waiting = state === "checking";
  const [data, setData] = useState(EMPTY), [status, setStatus] = useState("loading"); // loading, ready or an Error
  const channel = useRef(null), latest = useRef(0);

  const reload = useCallback(async () => {
    const turn = ++latest.current;
    try {
      const found = await db.loadAll({ admin });
      if (turn === latest.current) { setData(found); setStatus("ready"); }
      return found;
    } catch (e) { if (turn === latest.current) setStatus(e instanceof Error ? e : new Error("The projects could not be loaded. Reload the page to try again.")); }
  }, [admin]);
  // Saves, then resolves with the data as it is stored now
  const write = useCallback(async ops => {
    await db.write(ops); channel.current?.postMessage("changed");
    return reload();
  }, [reload]);

  useEffect(() => {
    if (waiting) return;
    setStatus("loading"); setData(EMPTY); reload();
    channel.current = new BroadcastChannel("stemnoid"); // keeps other open tabs up to date
    channel.current.onmessage = reload;
    return () => channel.current.close();
  }, [reload, waiting]);

  const value = useMemo(() => ({ ...data, status, write }), [data, status, write]);
  return <DataContext value={value}>{children}</DataContext>;
}
