import { createContext, useContext } from "react";
// { draft, set(path, value), edit(change, focusPath?) }
export const EditorContext = createContext(null);
export const useEditor = () => useContext(EditorContext);
