import { useState } from "react";
import { saveImage } from "@/data/db";
import { useImage } from "@/data/useImage";
import { shrinkImage } from "@/shared/lib/image";
import { Icon } from "@/shared/ui/Icon";
import { useToast } from "@/shared/ui/ToastProvider";
import { useEditor } from "./EditorContext";

export function ImagePicker({ path, label }) {
  const { draft, set } = useEditor(), { attempt } = useToast(), [over, setOver] = useState(false), image = draft[path], src = useImage(image);
  const pick = file => { if (file) attempt(async () => set(path, await saveImage(await shrinkImage(file)))); };
  return <div className="field"><span className="lab">{label}</span>
    <label className={over ? "drop file over" : "drop file"} onDragOver={e => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)} onDrop={e => { e.preventDefault(); setOver(false); pick(e.dataTransfer.files[0]); }}>
      <input type="file" accept="image/*" aria-label={label} onChange={e => { const f = e.target.files[0]; e.target.value = ""; pick(f); }} />
      {image ? src && <img src={src} alt="" /> : <span><Icon name="add_photo_alternate" />Choose an image, or drop it here</span>}
    </label>
    {image && <button type="button" className="text" onClick={() => set(path, null)}>Remove image</button>}
  </div>;
}
