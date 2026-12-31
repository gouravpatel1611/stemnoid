// Works out where everything goes in the wiring diagram, from the connection tables.
import { cut } from "@/shared/lib/text";

// A circuit trace like the one in the logo: straight, 45 degrees, straight.
export const trace = (x1, y1, bend, x2, y2, most = 999) => `M${x1} ${y1}H${bend}L${bend + Math.min(Math.abs(y2 - y1), most)} ${y2}H${x2}`;

const fromSupply = pin => /supply|battery|external|adapter/i.test(pin);
const wireKind = pin => (/GND|ground|\(-\)/i.test(pin) ? "gnd" : /\dV|VIN|VCC/i.test(pin) ? "pwr" : "sig");

// The Arduino comes first, then any part that has wires of its own, such as a motor driver
export const boardsIn = tables => [...new Set(tables.filter(t => t.heads.length === 2 && t.heads[0]).map(t => t.heads[0]))];

// Returns null when there is nothing to draw
export function layoutDiagram(tables, board = boardsIn(tables)[0]) {
  const wires = [], parts = []; let y = 8;
  for (const t of tables) {
    const rows = t.rows.map((r, i) => ({ pin: r[0], label: r[1], resistor: /resistor/i.test(t.notes[i]) })).filter(r => r.pin && r.label);
    if (t.heads.length !== 2 || t.heads[0] !== board || !rows.length) continue;
    const height = 38 + rows.length * 28, top = y;
    parts.push({ name: cut(t.heads[1], 27), y, height });
    rows.forEach((r, i) => wires.push({ ...r, kind: wireKind(r.pin), supply: fromSupply(r.pin), y2: top + 48 + i * 28 }));
    y += height + 14;
  }
  const own = wires.filter(w => !w.supply), supplies = wires.filter(w => w.supply);
  if (!own.length) return null;
  const mid = (own[0].y2 + own.at(-1).y2) / 2;
  own.forEach(w => { w.y1 = mid + (w.y2 - mid) * (own.length > 2 ? .82 : 1); });
  const top = Math.max(2, own[0].y1 - 46), bottom = own.at(-1).y1 + 20;
  supplies.forEach((w, i) => { w.y1 = bottom + 28 + i * 40; });
  return { board: cut(board, 19), top, bottom, parts, wires, supplies, height: Math.max(y - 6, bottom + 6, ...supplies.map(w => w.y1 + 22)) };
}
