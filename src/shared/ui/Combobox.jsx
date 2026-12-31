import { useId, useLayoutEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { same } from "@/shared/lib/text";

const rank = (o, q) => { const t = o.value.toLowerCase(); return t === q ? 0 : t.startsWith(q) ? 1 : t.includes(q) ? 2 : o.also?.includes(q) ? 3 : 9; };

// A text box with a type-to-choose list. options: [{ value, group?, also?, hint? }]; also = other words that find it.
// onPick(name), when given, gets a choice from the list instead of onChange.
// onCreate(text) may open a form and resolve with the new name; onNext moves on after Enter.
export function Combobox({ value, onChange, options, onCreate, onPick, noun, onNext, ...input }) {
  const id = useId(), ref = useRef(null), listRef = useRef(null), hush = useRef(false);
  const [open, setOpen] = useState(false), [typing, setTyping] = useState(false), [active, setActive] = useState(-1), [place, setPlace] = useState({});

  const items = useMemo(() => {
    if (!open) return [];
    const q = typing ? value.trim().toLowerCase() : "";
    let found = options.filter(o => rank(o, q) < 9);
    if (q) found = found.sort((a, b) => rank(a, q) - rank(b, q)).map(o => ({ value: o.value, hint: o.hint }));
    if (onCreate) found = [...found, { create: true, value: q && !found.some(o => same(o.value, q)) ? value.trim() : "" }];
    return found;
  }, [open, options, value, typing, onCreate]);
  const shown = open && items.length > 0;

  useLayoutEffect(() => {
    if (!shown) return;
    const fit = () => {
      const r = ref.current.getBoundingClientRect(), h = Math.min(290, listRef.current.scrollHeight + 4), w = Math.max(r.width, 230);
      const above = r.bottom + h > innerHeight && r.top > h;
      setPlace({ width: w, left: Math.max(8, Math.min(r.left, innerWidth - w - 8)), ...(above ? { bottom: innerHeight - r.top + 4 } : { top: r.bottom + 4 }) });
    };
    const moved = e => {
      if (e.target === listRef.current) return;
      const r = ref.current.getBoundingClientRect();
      r.bottom < 0 || r.top > innerHeight ? setOpen(false) : fit();
    };
    fit(); addEventListener("scroll", moved, true); addEventListener("resize", fit);
    return () => { removeEventListener("scroll", moved, true); removeEventListener("resize", fit); };
  }, [shown, items]);
  useLayoutEffect(() => { if (shown && active >= 0) document.getElementById(`${id}-${active}`)?.scrollIntoView({ block: "nearest" }); }, [shown, active, id]);

  const show = () => { setTyping(false); setActive(-1); setOpen(true); };
  async function choose(item, onward) {
    setOpen(false); let name = item.value;
    if (item.create) {
      hush.current = true; name = await onCreate(item.value); hush.current = false;
      if (!name) return;
    }
    (onPick || onChange)(name); if (onward) onNext?.(ref.current);
  }
  function keyDown(e) {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault(); if (!shown) return show();
      setActive(a => (e.key === "ArrowDown" ? (a + 1) % items.length : a <= 0 ? items.length - 1 : a - 1));
    } else if (e.key === "Escape" && shown) { e.preventDefault(); setOpen(false); }
    else if (e.key === "Enter") { if (shown && active >= 0) { e.preventDefault(); choose(items[active], true); } else setOpen(false); }
  }
  function typed(e) {
    const q = e.target.value.trim().toLowerCase();
    onChange(e.target.value); setTyping(true); setOpen(true); setActive(q && options.some(o => rank(o, q) < 9) ? 0 : -1);
  }

  return <>
    <input {...input} ref={ref} value={value} role="combobox" aria-expanded={shown} aria-controls={id} aria-autocomplete="list" aria-activedescendant={shown && active >= 0 ? `${id}-${active}` : undefined} autoComplete="off"
      onChange={typed} onKeyDown={keyDown} onBlur={() => setOpen(false)} onClick={() => { if (!open) show(); }} onFocus={e => { if (!hush.current) { e.target.select(); show(); } }} />
    {shown && createPortal(
      <ul className="combo" id={id} role="listbox" ref={listRef} style={place} onMouseDown={e => e.preventDefault()}>
        {items.map((o, i) => [
          o.group && o.group !== items[i - 1]?.group && <li key={"g" + i} className="group-label" role="presentation">{o.group}</li>,
          <li key={i} id={`${id}-${i}`} role="option" aria-selected={i === active} className={o.create ? "create" : undefined} onClick={() => choose(o)}>
            {!o.create ? <>{o.value}{o.hint && <span className="hint">{o.hint}</span>}</> : o.value ? `Add “${o.value}” as a new ${noun}` : `Add a new ${noun}`}
          </li>
        ])}
      </ul>, document.body)}
  </>;
}
