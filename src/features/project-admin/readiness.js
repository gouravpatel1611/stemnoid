import { layoutDiagram } from "@/features/wiring/diagram";

const REQUIRED = [["title", "a name"], ["short", "a short description"], ["cat", "a category"], ["code", "the Arduino code"]];
// What must be filled before publishing: [[field, words], ...]
export const missing = p => REQUIRED.filter(([key]) => !p[key].trim());
// What would make a project more complete
export const gaps = p => [!p.cat && "category", !p.short && "description", !p.code.trim() && "code", !p.photo && "photo", !p.circuit && !layoutDiagram(p.tables) && "wiring", !p.parts.length && "parts", !p.steps.length && "build steps"].filter(Boolean);
