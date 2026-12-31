import { same } from "@/shared/lib/text";
export const projectsUsing = (projects, name) => projects.filter(p => p.parts.some(x => same(x.name, name)) || p.tables.some(t => t.heads.some(h => same(h, name))));
export const pinsOf = (components, name) => components.find(c => same(c.name, name))?.pins || [];
