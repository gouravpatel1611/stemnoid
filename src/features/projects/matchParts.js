import { same } from "@/shared/lib/text";

// Parts that nearly every project uses. Choosing by them would not narrow anything down.
const COMMON = /arduino|breadboard|jumper|cable|resistor|supply|battery|chassis|rfid card/i;
export const mainParts = p => [...new Set(p.parts.map(x => x.name.trim()))].filter(n => n && !COMMON.test(n));

// Everyday words people type for a part, tested against its name
const ALSO = [
  [/hc-?sr04/i, "ultrasonic distance"], [/servo/i, "servo motor"], [/\bir\b/i, "infrared proximity"], [/ldr/i, "light sensor"], [/dht/i, "temperature humidity"],
  [/mq-?135/i, "air quality smoke"], [/mq-?2\b/i, "smoke gas"], [/mq-?3\b/i, "alcohol"], [/ttp223/i, "touch"], [/rc522/i, "card scanner"], [/lcd/i, "display screen"],
  [/tm1637/i, "clock display"], [/max7219/i, "dot matrix display"], [/l298/i, "motor driver"], [/gear motor/i, "dc motor wheel"], [/nodemcu/i, "esp8266 wi-fi wifi"], [/hc-?05/i, "bluetooth"]
];

// Every main part in these projects, most used first
export function partOptions(projects) {
  const count = new Map();
  for (const p of projects) for (const n of mainParts(p)) { const key = n.toLowerCase(), old = count.get(key); count.set(key, { value: old?.value || n, uses: (old?.uses || 0) + 1 }); }
  return [...count.values()].sort((a, b) => b.uses - a.uses || a.value.localeCompare(b.value))
    .map(o => ({ ...o, hint: `${o.uses}`, also: ALSO.filter(([name]) => name.test(o.value)).map(([, words]) => words).join(" ") }));
}

// Projects that use the chosen parts, split by all or some of them. The ones needing least else come first.
export function matchParts(projects, chosen) {
  const has = (list, n) => list.some(x => same(x, n));
  const rows = projects.map(project => { const own = mainParts(project); return { project, hits: chosen.filter(n => has(own, n)).length, needs: own.filter(n => !has(chosen, n)) }; })
    .filter(r => r.hits).sort((a, b) => b.hits - a.hits || a.needs.length - b.needs.length);
  return { all: rows.filter(r => r.hits === chosen.length), some: rows.filter(r => r.hits < chosen.length) };
}
