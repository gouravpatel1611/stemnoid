import { useEffect, useState } from "react";
import { loadImage } from "./db";

// Turns a project's photo address into something <img> can show. Empty while it is loading.
export function useImage(address) {
  const stored = address?.startsWith("img:"), [found, setFound] = useState({});
  useEffect(() => {
    if (!stored) return;
    let current = true;
    loadImage(address).then(src => current && setFound({ address, src }), () => {});
    return () => { current = false; };
  }, [address, stored]);
  return stored ? (found.address === address ? found.src : null) : address;
}
